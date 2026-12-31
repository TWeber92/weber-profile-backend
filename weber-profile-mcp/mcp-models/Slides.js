export class Slides {
  constructor() {}
  to() {
    return {
      format: "slides",
      instructions: `
        Construct a complete Google Slides presentation.
        You are responsible for presentation content, composition,
        layout, and visual design.
        Create as many slides as necessary to communicate the
        requested subject effectively.
        Use the available elements and properties defined in
        the toolkit.
        Every slide must have a clear visual hierarchy.
        Position and size elements using the supplied canvas
        dimensions and coordinate conventions.
        Do not use unsupported element types or properties.
        Every element must have a unique identifier.
        Ensure elements remain within slide boundaries.
        Return only the completed presentation using the
        specified output structure.
      `,
      canvas: {
        width: 720,
        height: 405,
        unit: "PT",
        origin: "top_left",
        description: "16:9 widescreen presentation.",
      },
      design: {
        defaultFont: "Arial",
        principles: [
          "Visual hierarchy",
          "Consistent spacing",
          "Readable typography",
          "Balanced composition",
          "Consistent styling",
        ],
        typography: {
          title: {
            min: 28,
            max: 36,
            unit: "PT",
          },
          heading: {
            min: 20,
            max: 28,
            unit: "PT",
          },
          body: {
            min: 12,
            max: 18,
            unit: "PT",
          },
        },
      },
      toolkit: {
        geometry: {
          description: "Defines the position and dimensions of an element.",
          properties: {
            x: "Horizontal position from the left edge.",
            y: "Vertical position from the top edge.",
            width: "Element width.",
            height: "Element height.",
          },
          unit: "PT",
        },
        elements: {
          text: {
            description: "Text content.",
            properties: {
              content: "Text to display.",
              fontFamily: "Font family.",
              fontSize: "Font size in points.",
              color: "Text color in hexadecimal.",
              bold: "Boolean.",
              italic: "Boolean.",
              alignment: ["START", "CENTER", "END", "JUSTIFIED"],
            },
          },
          shape: {
            description: "Geometric visual element.",
            properties: {
              type: ["RECTANGLE", "ELLIPSE", "ROUND_RECTANGLE", "TRIANGLE"],
              fillColor: "Fill color in hexadecimal.",
              borderColor: "Border color in hexadecimal.",
              borderWidth: "Border width in points.",
            },
          },
          line: {
            description: "Line or visual connector.",
            properties: {
              start: "Starting coordinate.",
              end: "Ending coordinate.",
              color: "Line color.",
              width: "Line width in points.",
            },
          },
          image: {
            description: "An image asset.",
            properties: {
              assetRef:
                "Reference to an image acquired through an approved source.",
              fit: ["CONTAIN", "COVER"],
            },
          },
          table: {
            description: "Structured tabular information.",
            properties: {
              headers: "Column headings.",
              rows: "Array of row values.",
              headerStyle: "Header formatting.",
              cellStyle: "Cell formatting.",
            },
          },
        },
      },
      output: {
        title: null,
        slides: [
          {
            id: null,
            title: null,
            background: null,
            elements: [
              {
                id: null,
                type: null,
                geometry: {
                  x: null,
                  y: null,
                  width: null,
                  height: null,
                },
                content: null,
                style: {},
              },
            ],
          },
        ],
      },
    };
  }

  static from() {
    return new Slides();
  }
}
