const RGL = require("react-grid-layout");
console.log("Keys on RGL:", Object.keys(RGL));
console.log("Type of RGL.WidthProvider:", typeof RGL.WidthProvider);
console.log("Type of RGL.Responsive:", typeof RGL.Responsive);
if (RGL.default) {
    console.log("Keys on RGL.default:", Object.keys(RGL.default));
    console.log("Type of RGL.default.WidthProvider:", typeof RGL.default.WidthProvider);
}
console.log("WidthProvider direct export?", RGL.WidthProvider ? "Yes" : "No");
