# Haozhuang Chi — Bilingual GitHub Pages (Academic × Industry)

English: `/`  
中文: `/zh/`

## Fix for broken images on your current URL
Your site URL is:
https://fisher75.github.io/haozhuangchi.github.io/

So `_config.yml` uses:
- url: https://fisher75.github.io
- baseurl: /haozhuangchi.github.io

## Deploy
1) Replace your repo root with this folder content:
   https://github.com/fisher75/haozhuangchi.github.io
2) GitHub → Settings → Pages:
   - Deploy from branch
   - main / (root)
3) Visit:
   https://fisher75.github.io/haozhuangchi.github.io/

## Google Search Visibility

The site uses server-rendered Jekyll HTML. The decorative WebGL banner is not
required to read or crawl the biography, project links, or publications.
`jekyll-sitemap` generates the sitemap, while Minimal Mistakes emits the canonical
URL, description and Person structured data from `_config.yml`. Do not add a
second `{% seo %}` tag; the theme already generates these fields.

1. After publishing, add a **URL-prefix property** in Google Search Console:
   `https://fisher75.github.io/haozhuangchi.github.io/`.
2. Select **HTML file** verification. The supplied verification file is stored at
   the repository root as `googledbcb4ce44fedc87c.html`. Publish it, then confirm
   that `https://fisher75.github.io/haozhuangchi.github.io/googledbcb4ce44fedc87c.html`
   displays `google-site-verification: googledbcb4ce44fedc87c.html` before clicking
   **Verify** in Search Console. Keep this file unchanged after verification.
   No deployment or verification has been performed on your behalf. The separate
   `google_site_verification` setting is only for the alternative **HTML tag**
   method; leave it empty when using this file. Do not put the filename there.
3. In Sitemaps, submit `sitemap.xml`. The full sitemap URL is
   `https://fisher75.github.io/haozhuangchi.github.io/sitemap.xml`.
4. Inspect the homepage and `/zh/` with **URL inspection**. Check the indexed
   status and Google-selected canonical URL, run **Test live URL**, then use
   **Request indexing** if appropriate. A successful live test does not itself
   prove that a page is indexed.
5. Link this exact homepage from your Google Scholar, LinkedIn, GitHub profile
   and lab profile where you control those links. These external profiles have
   not been modified by this repository update.

Google can take days or weeks to recrawl, and a request does not guarantee
indexing or a particular ranking. Search results from another engine cannot
confirm Google's index state; the owner's Search Console report is needed.

This is a project-path site. Crawlers check `https://fisher75.github.io/robots.txt`,
not `/haozhuangchi.github.io/robots.txt`. A missing root robots.txt (404) does not
block Google. Do not rename the repository or change the canonical URLs just
to troubleshoot indexing; that would be a separate site migration.

References: [URL-prefix properties](https://support.google.com/webmasters/answer/34592),
[ownership verification](https://support.google.com/webmasters/answer/9008080#html_verification),
[URL inspection](https://support.google.com/webmasters/answer/9012289),
[requesting a recrawl](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl),
[robots.txt handling](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec).
