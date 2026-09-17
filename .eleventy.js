const markdownIt = require('markdown-it');
const markdownItAttrs = require('markdown-it-attrs');
const markdownItAnchor = require('markdown-it-anchor');
const markdownItMark = require('markdown-it-mark');
const markdownItContainer = require('markdown-it-container');
const syntaxHighlight = require('@11ty/eleventy-plugin-syntaxhighlight');
const pluginTOC = require('eleventy-plugin-toc');

module.exports = function (eleventyConfig) {
  const md = markdownIt({
    html: true,
    breaks: true,
    linkify: true,
  })
    .use(markdownItAttrs)
    .use(markdownItAnchor)
    .use(markdownItMark)
    .use(markdownItContainer, 'warning')
    .use(markdownItContainer, 'info')
    .use(markdownItContainer, 'note');

  eleventyConfig.setLibrary('md', md);
  eleventyConfig.addPlugin(syntaxHighlight);
  eleventyConfig.addPlugin(pluginTOC, { tags: ['h2', 'h3'], wrapper: 'nav' });

  eleventyConfig.addFilter('tocClasses', function(tocHtml) {
    if (!tocHtml) return '';
    return tocHtml
      .replace(/<ul>/g, '<ul class="list-group">')
      .replace(/<li>/g, '<li class="list-group-item">')
      .replace(/<a /g, '<a class="text-decoration-none text-secondary small" ');
  });

  eleventyConfig.addPassthroughCopy('src/css');
  eleventyConfig.addPassthroughCopy('src/js');
  eleventyConfig.addPassthroughCopy('src/assets');
  eleventyConfig.addPassthroughCopy({ 'src/robots.txt': '/robots.txt' });
  eleventyConfig.addPassthroughCopy({ 'src/sitemap.xml': '/sitemap.xml' });

  return {
    dir: {
      input: 'src',
      output: '_site',
      includes: '_includes',
      data: '_data',
    },
  };
};
