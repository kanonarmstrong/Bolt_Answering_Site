<?php
/* Behaviour checks for the Bolt Blog Connector's forward (AFMBP-2734). Run: php tools/blog/wordpress/connector-test.php
   (the Blog workflow's PR check does). It stubs the few WordPress functions the plugin uses, loads the plugin, and runs
   its template_redirect handler for each case: where a visitor of the WordPress copy is sent, with which query string. */

define('ABSPATH', __DIR__ . '/');

$GLOBALS['hooks'] = array();
function add_action($hook, $fn, $priority = 10, $args = 1) { $GLOBALS['hooks'][$hook][] = $fn; }
function add_filter($hook, $fn, $priority = 10, $args = 1) { $GLOBALS['hooks'][$hook][] = $fn; }

$GLOBALS['state'] = array();
function st($key, $default = null) { return array_key_exists($key, $GLOBALS['state']) ? $GLOBALS['state'][$key] : $default; }
function get_option($name, $default = false) { return st('option', $default); }
function wp_parse_args($args, $defaults) { return array_merge($defaults, (array) $args); }
function untrailingslashit($s) { return rtrim($s, '/\\'); }
function is_user_logged_in() { return st('logged_in', false); }
function is_preview() { return st('preview', false); }
function is_admin() { return false; }
function wp_doing_ajax() { return false; }
function wp_doing_cron() { return false; }
function is_feed() { return st('feed', false); }
function is_singular($type = '') { return st('single', false); }
function is_category() { return st('category', false); }
function get_queried_object_id() { return 42; }
function get_queried_object() { return (object) array('slug' => st('cat_slug', 'tips')); }
function get_post_field($field, $id) { return st('post_name', 'my-post'); }

/* wp_redirect() throws so the handler's `exit` never runs and the next case can. */
class Redirected extends Exception { public $location; public $status; }
function wp_redirect($location, $status = 302, $by = 'WordPress') {
    $e = new Redirected('redirect');
    $e->location = $location;
    $e->status = $status;
    throw $e;
}

/* WordPress's own public query vars (WP::$public_query_vars), which route requests on the WordPress copy. */
class WP_Stub {
    public $public_query_vars = array('m', 'p', 'posts', 'w', 'cat', 'withcomments', 'withoutcomments', 's', 'search', 'exact',
        'sentence', 'calendar', 'page', 'paged', 'more', 'tb', 'pb', 'author', 'order', 'orderby', 'year', 'monthnum', 'day',
        'hour', 'minute', 'second', 'name', 'category_name', 'tag', 'feed', 'author_name', 'pagename', 'page_id', 'error',
        'attachment', 'attachment_id', 'subpost', 'subpost_id', 'preview', 'robots', 'favicon', 'taxonomy', 'term', 'cpage',
        'post_type', 'embed');
}
$GLOBALS['wp'] = new WP_Stub();

require __DIR__ . '/bolt-blog-connector.php';

/** Runs the plugin's template_redirect handler: [status, location] when it forwards, null when it doesn't. */
function forward($state, $query = '') {
    $GLOBALS['state'] = $state;
    $_SERVER['QUERY_STRING'] = $query;
    try {
        foreach ($GLOBALS['hooks']['template_redirect'] as $fn) {
            $fn();
        }
    } catch (Redirected $e) {
        return array($e->status, $e->location);
    }
    return null;
}

$fails = 0;
function check($name, $got, $want) {
    global $fails;
    if ($got === $want) {
        echo "ok   $name\n";
        return;
    }
    $fails++;
    echo "FAIL $name\n     got:  " . var_export($got, true) . "\n     want: " . var_export($want, true) . "\n";
}

$B = 'https://www.boltanswering.com/blog/';
$post = array('single' => true);

check('a post forwards (301) to the same post on boltanswering.com/blog',
    forward($post), array(301, $B . 'my-post/'));
check('tracking tags travel with it: UTM tags and Facebook\'s click id',
    forward($post, 'utm_source=facebook&utm_medium=social&utm_campaign=b2s&fbclid=IwAR0abc-_123'),
    array(301, $B . 'my-post/?utm_source=facebook&utm_medium=social&utm_campaign=b2s&fbclid=IwAR0abc-_123'));
check('values stay encoded exactly as sent',
    forward($post, 'utm_campaign=spring%20promo&gclid=Cj0K%2Fx'),
    array(301, $B . 'my-post/?utm_campaign=spring%20promo&gclid=Cj0K%2Fx'));
check("WordPress's own routing vars are dropped, tags kept",
    forward($post, 'p=42&utm_source=b2s&cat=3&preview=true'),
    array(301, $B . 'my-post/?utm_source=b2s'));
check('only routing vars: no query string at all',
    forward($post, 'p=42'), array(301, $B . 'my-post/'));
check('empty pairs are skipped',
    forward($post, 'utm_source=x&&fbclid=y&'), array(301, $B . 'my-post/?utm_source=x&fbclid=y'));
check('a category forwards to the same category',
    forward(array('category' => true, 'cat_slug' => 'running-the-business'), 'utm_source=x'),
    array(301, $B . 'category/running-the-business/?utm_source=x'));
check('a feed forwards to the public feed',
    forward(array('feed' => true), 'feed=rss2'), array(301, $B . 'feed.xml'));
check('anything else forwards to the blog home',
    forward(array(), 'utm_source=x'), array(301, $B . '?utm_source=x'));
check('the site address setting may end in a slash',
    forward(array('single' => true, 'option' => array('site_url' => 'https://www.boltanswering.com/'))), array(301, $B . 'my-post/'));
check('logged-in users are not forwarded', forward(array('single' => true, 'logged_in' => true)), null);
check('previews are not forwarded', forward(array('single' => true, 'preview' => true)), null);
check('the Redirect visitors switch turns it off', forward(array('single' => true, 'option' => array('redirect' => '0'))), null);

echo $fails ? "$fails FAILED\n" : "ALL OK\n";
exit($fails ? 1 : 0);
