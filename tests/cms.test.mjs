import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

// Basic static security & integrity checks + live HTTP checks when server is running
test("no hardcoded admin passwords or service-role keys in client code", () => {
  const srcRoot = path.join(process.cwd(), "src");
  const files = [];

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) files.push(full);
    }
  }
  walk(srcRoot);

  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    const isClient = content.includes('"use client"') || content.includes("'use client'");
    if (isClient) {
      assert.equal(
        content.includes("SUPABASE_SERVICE_ROLE_KEY"),
        false,
        `Client file ${file} must never reference SUPABASE_SERVICE_ROLE_KEY`
      );
      assert.equal(
        content.includes("ADMIN_PASSWORD"),
        false,
        `Client file ${file} must never reference ADMIN_PASSWORD`
      );
    }
  }
});

test("supabase schema defines all 11 required tables and RLS", () => {
  const schemaPath = path.join(process.cwd(), "supabase", "schema.sql");
  const sql = fs.readFileSync(schemaPath, "utf8");
  const requiredTables = [
    "admin_profiles",
    "portfolio_profile",
    "resumes",
    "projects",
    "skills",
    "education",
    "experience",
    "certifications",
    "social_links",
    "contact_messages",
    "website_settings",
  ];
  for (const table of requiredTables) {
    assert.ok(sql.includes(`create table if not exists public.${table}`), `Missing table ${table}`);
    assert.ok(sql.includes(`alter table public.${table} enable row level security`), `Missing RLS for ${table}`);
  }
});
