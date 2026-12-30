/**
 * Promotes single-line `$$...$$` paragraphs to display math blocks so authors
 * don't have to split `$$` onto separate lines just to get centered display math.
 */
export default function remarkDisplayMath() {
    return (tree, file) => {
        const source = typeof file.value === "string" ? file.value : String(file.value ?? "");
        const walk = (node) => {
            if (!node || !Array.isArray(node.children)) return;
            for (let i = 0; i < node.children.length; i++) {
                const child = node.children[i];
                if (
                    child.type === "paragraph" &&
                    child.children?.length === 1 &&
                    child.children[0].type === "inlineMath"
                ) {
                    const math = child.children[0];
                    const start = math.position?.start?.offset;
                    const end = math.position?.end?.offset;
                    const isDoubleDollar =
                        typeof start === "number" &&
                        typeof end === "number" &&
                        source.slice(start, start + 2) === "$$" &&
                        source.slice(end - 2, end) === "$$";

                    if (isDoubleDollar) {
                        node.children[i] = {
                            type: "math",
                            meta: null,
                            value: math.value,
                            data: {
                                hName: "pre",
                                hChildren: [
                                    {
                                        type: "element",
                                        tagName: "code",
                                        properties: { className: ["language-math", "math-display"] },
                                        children: [{ type: "text", value: math.value }],
                                    },
                                ],
                            },
                            position: child.position,
                        };
                        continue;
                    }
                }
                walk(child);
            }
        };
        walk(tree);
    };
}
