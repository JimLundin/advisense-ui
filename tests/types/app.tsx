// Compiled, never run, as an app would compile it: against the built package, under each way TypeScript finds modules.
import * as React from "react";
import { Button, DataTable, Table, List, MessageBar, AlertDialogAction, Loaded, AppShell, type TableColumn } from "@advisense/ui";

interface Vendor { id: string; name: string; spend: number }
const vendors: Vendor[] = [];
const columns: TableColumn<Vendor>[] = [{ key: "name", header: "Vendor" }, { key: "menu", header: "Actions", actions: true, render: (v) => <Button>{v.name}</Button> }];

export const good = [
  <Table columns={columns} data={vendors} getRowId={(v) => v.id} />,
  <Table columns={[{ key: "name", header: "Vendor" }, { key: "spend", header: "Spend", render: (v) => v.spend.toFixed(1) }]} data={vendors} getRowId={(v) => v.id} />,
  <Table columns={[{ key: "a", header: "A" }]} data={[{ a: 1 }]} getRowId={(r) => String(r.a)} />,
  <DataTable columns={[{ accessorKey: "name", header: "Vendor" }]} data={vendors} getRowId={(v) => v.id} />,
];
const gone: string[] = [];
export const marked = [
  <Loaded data={vendors} error={undefined}>{(all) => all.map((v) => v.name)}</Loaded>,
  <List id="vendors" data-test="vendors">{null}</List>,
  <MessageBar label="Reply" onSend={async (text) => { gone.push(text); }} />,
  <MessageBar label="Reply" onSend={(text) => gone.push(text)} />,
  <AlertDialogAction onClick={() => gone.push("x")}>Delete</AlertDialogAction>,
  <AlertDialogAction onClick={() => Promise.resolve(1)}>Delete</AlertDialogAction>,
];
export const bad = [
  // @ts-expect-error a read without its error: a failed one would look like an empty list
  <Loaded data={vendors}>{(all) => all.length}</Loaded>,
  // @ts-expect-error the person's menu always has a way to sign out
  <AppShell account={{ name: "Anna Lindqvist" }}>{null}</AppShell>,
  // @ts-expect-error a column that is no field of the row and draws nothing would stay empty
  <Table columns={[{ key: "nmae", header: "Vendor" }]} data={vendors} getRowId={(v) => v.id} />,
  // @ts-expect-error the look is locked
  <Button className="mine">Save</Button>,
  // @ts-expect-error the look is locked, also on parts that take only an id and data- attributes
  <List className="mine">{null}</List>,
  // @ts-expect-error not a variant
  <Button variant="loud">Save</Button>,
];
