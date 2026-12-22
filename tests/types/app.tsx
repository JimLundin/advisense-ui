// Compiled, never run, as an app would compile it: against the built package, under each way TypeScript finds modules.
import * as React from "react";
import { Button, DataTable, Table, type TableColumn } from "@advisense/ui";

interface Vendor { id: string; name: string; spend: number }
const vendors: Vendor[] = [];
const columns: TableColumn<Vendor>[] = [{ key: "name", header: "Vendor" }, { key: "menu", header: "Actions", actions: true, render: (v) => <Button>{v.name}</Button> }];

export const good = [
  <Table columns={columns} data={vendors} getRowId={(v) => v.id} />,
  <Table columns={[{ key: "name", header: "Vendor" }, { key: "spend", header: "Spend", render: (v) => v.spend.toFixed(1) }]} data={vendors} getRowId={(v) => v.id} />,
  <Table columns={[{ key: "a", header: "A" }]} data={[{ a: 1 }]} getRowId={(r) => String(r.a)} />,
  <DataTable columns={[{ accessorKey: "name", header: "Vendor" }]} data={vendors} getRowId={(v) => v.id} />,
];
export const bad = [
  // @ts-expect-error a column that is no field of the row and draws nothing would stay empty
  <Table columns={[{ key: "nmae", header: "Vendor" }]} data={vendors} getRowId={(v) => v.id} />,
  // @ts-expect-error the look is locked
  <Button className="mine">Save</Button>,
  // @ts-expect-error not a variant
  <Button variant="loud">Save</Button>,
];
