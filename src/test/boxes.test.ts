import { describe, expect, it } from "vitest";
import { addBox, initialBoxes, removeBox, updateBox } from "@/lib/boxes";

describe("Box management", () => {
  it("applies a valid color to only the chosen box and rejects invalid colors", () => {
    const boxes = updateBox(initialBoxes, "vice", { color: "#FFAA22" });
    expect(boxes[0]?.color).toBe("#FFAA22");
    expect(boxes[1]).toEqual(initialBoxes[1]);
    expect(updateBox(boxes, "vice", { color: "not-a-color" })).toEqual(boxes);
    expect(addBox(initialBoxes, "new", "New Box").at(-1)?.color).toMatch(/^#[0-9a-f]{6}$/i);
  });
  it("adds a named active box with clean zero figures", () => {
    expect(addBox(initialBoxes, "new", "  Store Box  ").at(-1)).toMatchObject({ id: "new", name: "Store Box", active: true, balance: 0, orders: 0 });
    expect(addBox(initialBoxes, "new", " ")).toEqual(initialBoxes);
  });
  it("removes only the chosen box, including the last one", () => {
    expect(removeBox(initialBoxes, "vice").map((box) => box.id)).toEqual(["bahaa"]);
    expect(removeBox(initialBoxes.slice(0, 1), "vice")).toEqual([]);
  });
  it("changes active status without deleting the box or changing other boxes", () => {
    const boxes = updateBox(initialBoxes, "vice", { active: false });
    expect(boxes).toHaveLength(2);
    expect(boxes[0]?.active).toBe(false);
    expect(boxes[1]).toEqual(initialBoxes[1]);
    expect(updateBox(boxes, "vice", { active: true })[0]?.active).toBe(true);
  });
  it("changes the selected box icon only", () => {
    const boxes = updateBox(initialBoxes, "bahaa", { icon: "gem" });
    expect(boxes[1]?.icon).toBe("gem");
    expect(boxes[0]).toEqual(initialBoxes[0]);
  });
});