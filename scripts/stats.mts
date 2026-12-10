import { eventCounts } from "../lib/store";

const rows = eventCounts();
if (rows.length === 0) {
  console.log("No events recorded yet.");
} else {
  console.log("day         event                count");
  for (const row of rows) {
    console.log(`${row.day}  ${row.name.padEnd(20)} ${row.count}`);
  }
}
