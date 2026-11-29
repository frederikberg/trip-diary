import { describe, expect, test } from "bun:test";
import { centroid, cluster, joinNames, spots } from "../web/map/cluster";

describe("cluster", () => {
  test("points within the radius group, far ones do not", () => {
    const groups = cluster(
      [
        { key: "a", x: 0, y: 0 },
        { key: "b", x: 30, y: 0 },
        { key: "c", x: 200, y: 0 },
      ],
      44,
    );
    expect(groups).toEqual([["a", "b"], ["c"]]);
  });

  test("the radius counts from the group's first point", () => {
    const groups = cluster(
      [
        { key: "a", x: 0, y: 0 },
        { key: "b", x: 40, y: 0 },
        { key: "c", x: 80, y: 0 },
      ],
      44,
    );
    expect(groups).toEqual([["a", "b"], ["c"]]);
  });

  test("the same points group the same way", () => {
    const pts = Array.from({ length: 50 }, (_, i) => ({ key: String(i), x: (i * 37) % 300, y: (i * 91) % 300 }));
    expect(cluster(pts, 44)).toEqual(cluster(pts, 44));
  });

  test("the centroid is the middle", () => {
    expect(
      centroid([
        { lat: 50, lon: 6 },
        { lat: 52, lon: 8 },
      ]),
    ).toEqual({ lat: 51, lon: 7 });
  });

  test("a wide marker counts from its nearer end", () => {
    const pts = [
      { key: "row", x: 0, y: 0, wide: 30 },
      { key: "near", x: 70, y: 0 },
      { key: "far", x: 200, y: 0 },
    ];
    expect(cluster(pts, 44)).toEqual([["row", "near"], ["far"]]);
    expect(cluster(pts.slice(1), 44)).toEqual([["near"], ["far"]]);
  });

  test("places a few metres apart share a spot, in the given order", () => {
    const home = spots(
      [
        { key: "ilse", lat: 51.3127, lon: 9.4797 },
        { key: "alone", lat: 51.33, lon: 9.5 },
        { key: "olaf", lat: 51.3127, lon: 9.4797 },
        { key: "pepe", lat: 51.31275, lon: 9.47975 },
      ],
      20,
    );
    expect(home).toEqual([["ilse", "olaf", "pepe"]]);
  });

  test("a place alone and one farther than the distance share no spot", () => {
    expect(
      spots(
        [
          { key: "a", lat: 51, lon: 7 },
          { key: "b", lat: 51.0003, lon: 7 },
        ],
        20,
      ),
    ).toEqual([]);
  });

  test("names join with commas and a final ampersand", () => {
    expect(joinNames(["A"])).toBe("A");
    expect(joinNames(["A", "B"])).toBe("A & B");
    expect(joinNames(["A", "B", "C"])).toBe("A, B & C");
  });
});
