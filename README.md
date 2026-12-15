# Nested JSON Flattener to Dotted CSV

[![Fastest Nested JSON Flattener to Dotted CSV on make.fun](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=nested-json-flattener)
[![Rank on make.fun](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/arsalive-dot/nested-json-flattener/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=nested-json-flattener&utm_content=rank)
[![Reward on make.fun](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/arsalive-dot/nested-json-flattener/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=nested-json-flattener&utm_content=reward)

Entry for the make.fun bounty "Fastest Nested JSON Flattener to Dotted CSV".

`main.ts` runs under Node.js 22 (`node main.ts`, standard library only). Each
run reads the one JSON file in `/input` (or `$MAKEFUN_INPUT_DIR`) — an array
of objects — and writes the flattened CSV table to the matching `.out` file
in `/output` (or `$MAKEFUN_OUTPUT_DIR`).

How it works:

- Nested plain objects are flattened into dotted column names
  (`user.address.city`); arrays stay as compact `JSON.stringify` text in a
  single cell, and `null` or missing fields are empty cells. An empty object
  contributes no column.
- Columns are the union over all rows, sorted in JavaScript's default
  string order (UTF-16 code units), and rows keep their input order.
- A field is quoted exactly when it contains a comma, a double quote, a
  line feed or a carriage return, with inner quotes doubled. Every line,
  header included, ends with one LF — so `[]` produces a single LF.
- For speed it parses once with `JSON.parse`, stores each row as a flat
  column/cell pair array, keeps the column set and index in
  null-prototype maps (so `__proto__` and `constructor` are ordinary
  column names), and builds each line with a filled array join.

Example: `[{"id":1,"user":{"name":"Ada","age":30}},{"id":2,"user":{"name":"Bob, Jr."},"active":true}]`
becomes

```text
active,id,user.age,user.name
,1,30,Ada
true,2,,"Bob, Jr."
```

Licensed under the MIT License; see `LICENSE`.
