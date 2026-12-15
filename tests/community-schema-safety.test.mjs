import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const schema001 = await readFile(new URL("../database/supabase/001_community_schema.sql", import.meta.url), "utf8");
const schema002 = await readFile(new URL("../database/supabase/002_community_operations.sql", import.meta.url), "utf8");

test("core Community tables enable RLS and explicitly revoke public access to private records", () => {
  for (const table of ["community_reports", "community_audit_events", "community_editorial_events"]) {
    assert.match(schema001, new RegExp("alter table public\\." + table + " enable row level security", "i"));
    assert.match(schema001, new RegExp("revoke all on table public\\." + table + " from anon, authenticated", "i"));
  }
  assert.doesNotMatch(schema001, /create policy[^;]+for\s+insert\s+to\s+anon/i);
  assert.doesNotMatch(schema001, /create policy[^;]+for\s+insert\s+to\s+authenticated/i);
});

test("only approved public read access is granted for directory and editorial content", () => {
  for (const table of ["community_institutions", "community_articles"]) {
    assert.match(schema001, new RegExp("alter table public\\." + table + " enable row level security", "i"));
    assert.match(schema001, new RegExp("grant select on table public\\." + table + " to anon, authenticated", "i"));
  }
  assert.match(schema001, /verified\s*=\s*true/i);
  assert.match(schema001, /status\s*=\s*'published'/i);
});

test("community operations tables enable RLS, have no public write grants, and require verified organizations", () => {
  const tables = [
    "community_organizations", "community_projects", "community_tasks",
    "community_events", "community_resource_posts"
  ];
  for (const table of tables) {
    assert.match(schema002, new RegExp("alter table public\\." + table + " enable row level security", "i"));
    assert.match(schema002, new RegExp("revoke all on table public\\." + table + " from anon, authenticated", "i"));
    assert.doesNotMatch(schema002, new RegExp("grant (insert|update|delete|all) on table public\\." + table + " to anon", "i"));
  }
  assert.match(schema002, /verification_status = 'verified'/i);
  assert.match(schema002, /visibility = 'public'/i);
});
