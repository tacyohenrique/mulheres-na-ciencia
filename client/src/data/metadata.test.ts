import { expect, it } from "vitest";
import { metadata, pagePaths } from "./metadata";
import { scientists } from "./scientists";

it("publica uma URL e um título próprios para cada biografia", () => {
  for (const s of scientists) {
    const route = "/cientistas/" + s.slug;
    expect(pagePaths).toContain(route);
    expect(metadata(route).title).toContain(s.name);
    expect(metadata(route).url).toMatch(new RegExp(route + "$"));
    expect(metadata(route).description).toBe(s.tagline);
  }
});
