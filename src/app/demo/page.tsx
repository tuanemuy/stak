import { type Node, generateId } from "@/lib/core/node";

import { Editor } from "@/components/core/editor/Editor";

function generateCard(): Node {
  const id = generateId();
  return {
    id,
    element: "block",
    props: {
      layout: "block",
      paddingBlock: {
        xl: "var(--spacing-md)",
      },
      paddingInline: {
        xl: "var(--spacing-md)",
      },
      backgroundColor: "var(--color-muted)",
      borderRadius: {
        xl: "var(--radius-md)",
      },
      boxShadow: {
        xl: "var(--shadow-md)",
      },
    },
    items: [
      {
        id: generateId(),
        element: "text",
        props: {
          content: "見出し",
          tag: "h1",
          fontSize: {
            xl: "var(--text-2xl)",
          },
          fontWeight: "var(--font-weight-bold)",
        },
        items: [],
      },
      {
        id: generateId(),
        element: "text",
        props: {
          content: id,
          tag: "p",
          offset: {
            xl: "var(--spacing-xs)",
          },
        },
        items: [],
      },
    ],
  };
}

const document: Node = {
  id: generateId(),
  element: "root",
  props: {},
  items: [
    {
      id: generateId(),
      element: "block",
      props: {
        tag: "section",
        widthType: "container",
        paddingBlock: {
          xl: "var(--spacing-2xl)",
        },
        backgroundColor: "var(--color-background)",
      },
      items: [
        {
          id: generateId(),
          element: "block",
          props: {
            layout: "block",
          },
          items: [
            {
              id: generateId(),
              element: "text",
              props: {
                content: "見出し",
                tag: "h1",
                fontSize: {
                  xl: "var(--text-4xl)",
                },
                fontWeight: "var(--font-weight-bold)",
                textAlign: {
                  xl: "center",
                },
              },
              items: [],
            },
            {
              id: generateId(),
              element: "text",
              props: {
                content: "説明です。説明です。説明です。説明です。説明です。",
                tag: "p",
                offset: {
                  xl: "var(--spacing-xs)",
                },
                textAlign: {
                  xl: "center",
                },
              },
              items: [],
            },
          ],
        },
        {
          id: generateId(),
          element: "block",
          props: {
            layout: "grid",
            columns: {
              sm: "1",
              md: "2",
              xl: "3",
            },
            gap: {
              md: "var(--spacing-sm)",
              xl: "var(--spacing-md)",
            },
            offset: {
              xl: "var(--spacing-lg)",
            },
          },
          items: [generateCard(), generateCard(), generateCard()],
        },
      ],
    },
    {
      id: generateId(),
      element: "block",
      props: {
        tag: "section",
        widthType: "container",
        paddingBlock: {
          xl: "var(--spacing-2xl)",
        },
        backgroundColor: "var(--color-background)",
      },
      items: [
        {
          id: generateId(),
          element: "block",
          props: {
            layout: "block",
          },
          items: [
            {
              id: generateId(),
              element: "text",
              props: {
                content: "見出し",
                tag: "h1",
                fontSize: {
                  xl: "var(--text-4xl)",
                },
                fontWeight: "var(--font-weight-bold)",
                textAlign: {
                  xl: "center",
                },
              },
              items: [],
            },
            {
              id: generateId(),
              element: "text",
              props: {
                content: "説明です。説明です。説明です。説明です。説明です。",
                tag: "p",
                offset: {
                  xl: "var(--spacing-xs)",
                },
                textAlign: {
                  xl: "center",
                },
              },
              items: [],
            },
          ],
        },
        {
          id: generateId(),
          element: "block",
          props: {
            layout: "grid",
            columns: {
              sm: "1",
              md: "2",
              xl: "3",
            },
            gap: {
              md: "var(--spacing-sm)",
              xl: "var(--spacing-md)",
            },
            offset: {
              xl: "var(--spacing-lg)",
            },
          },
          items: [generateCard(), generateCard(), generateCard()],
        },
      ],
    },
  ],
};

export default function Page() {
  return <Editor initialNode={document} />;
}
