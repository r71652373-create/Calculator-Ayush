console.log("Calculator Ayush Ready!");

function calculate(a, b, operator) {
  if (operator === "+") return a + b;
  if (operator === "-") return a - b;
  if (operator === "*") return a * b;
  if (operator === "/") {
    if (b === 0) return "शून्यले भाग गर्न मिल्दैन";
    return a / b;
  }
  return "गलत अपरेटर";
}
