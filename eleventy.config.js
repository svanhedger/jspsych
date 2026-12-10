import { HtmlBasePlugin } from "@11ty/eleventy";
import { load as yamlLoad } from "js-yaml";
import markdownIt from "markdown-it";
import fs from "node:fs";

const md = markdownIt({ html: false, typographer: true });

// The site lives at svanhedger.github.io/jspsych/. The preview build (PREVIEW=1) uses "/" instead.
const PREFIX = process.env.PREVIEW ? "/" : "/jspsych/";

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(HtmlBasePlugin);
  eleventyConfig.addDataExtension("yml", (c) => yamlLoad(c));
  // The task folders are served as they are, at /jspsych/scripts/<folder>/
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets", scripts: "scripts", img: "img", "favicon.ico": "favicon.ico" });
  eleventyConfig.addFilter("md", (s) => md.render(s || ""));
  eleventyConfig.addShortcode("year", () => String(new Date().getFullYear()));

  // Check that every listed script has a folder with index.html and README.md
  eleventyConfig.on("eleventy.before", () => {
    const data = yamlLoad(fs.readFileSync("src/_data/scripts.yml", "utf8"));
    for (const g of data.groups)
      for (const s of g.scripts)
        for (const f of ["index.html", "README.md"])
          if (!fs.existsSync(`scripts/${s.folder}/${f}`)) throw new Error(`scripts.yml: "${s.title}" needs scripts/${s.folder}/${f}`);
  });

  return {
    dir: { input: "src", output: "_site" },
    pathPrefix: PREFIX,
    templateFormats: ["njk"],
  };
}
