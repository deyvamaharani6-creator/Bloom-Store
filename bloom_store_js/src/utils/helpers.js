exports.isPositiveInt = (v) =>
  v !== null && v !== "" && typeof v !== "boolean" && Number.isInteger(Number(v)) && Number(v) > 0;
