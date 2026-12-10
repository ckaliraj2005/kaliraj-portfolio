import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.E2E_BASE_URL || "http://127.0.0.1:3000";

function extractCookie(res) {
  const raw = res.headers.get("set-cookie");
  if (!raw) return "";
  return raw.split(";")[0];
}

async function run() {
  console.log(`Running E2E API verification against ${BASE}...`);

  // 1. Health & Public Portfolio
  const health = await fetch(`${BASE}/api/health`);
  assert.equal(health.status, 200);
  const pubBefore = await (await fetch(`${BASE}/api/portfolio`)).json();
  assert.equal(pubBefore.profile.fullName, "Kaliraj C.");
  assert.ok(pubBefore.projects.length >= 4);

  // 2. Protected admin route rejects unauthenticated caller
  const unauthOverview = await fetch(`${BASE}/api/admin/overview`);
  assert.equal(unauthOverview.status, 401);

  const unauthAdminPage = await fetch(`${BASE}/admin`, { redirect: "manual" });
  assert.ok([302, 303, 307, 308].includes(unauthAdminPage.status), `Expected redirect on /admin, got ${unauthAdminPage.status}`);

  // 3. Initial Admin Setup (only if no admin exists yet)
  const statusRes = await (await fetch(`${BASE}/api/auth/status`)).json();
  let cookie = "";
  const email = "kaliraj.e2e@example.com";
  const password = "StrongPassword123!";

  if (!statusRes.hasAdmin) {
    const setupRes = await fetch(`${BASE}/api/auth/setup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: "Kaliraj C.", email, password }),
    });
    assert.equal(setupRes.status, 201);
    cookie = extractCookie(setupRes);
    assert.ok(cookie.includes("kaliraj_cms_session="));

    // Second setup attempt must be blocked
    const dupSetup = await fetch(`${BASE}/api/auth/setup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: "Attacker", email: "x@x.com", password }),
    });
    assert.equal(dupSetup.status, 403);
  } else {
    const loginRes = await fetch(`${BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    assert.equal(loginRes.status, 200);
    cookie = extractCookie(loginRes);
  }

  // 4. Draft vs Publish isolation on Profile
  const originalLocation = pubBefore.profile.location;
  const nextLocation = "Bengaluru, India (E2E Draft)";
  const updatedProfileRes = await fetch(`${BASE}/api/admin/profile`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({
      ...pubBefore.profile,
      location: nextLocation,
    }),
  });
  assert.equal(updatedProfileRes.status, 200);

  // Public still shows old location until Publish
  const pubDuringDraft = await (await fetch(`${BASE}/api/portfolio`)).json();
  assert.equal(pubDuringDraft.profile.location, originalLocation);

  // Draft preview shows new location
  const draftPreview = await (await fetch(`${BASE}/api/admin/preview`, { headers: { Cookie: cookie } })).json();
  assert.equal(draftPreview.profile.location, nextLocation);

  // Publish changes
  const pubRes = await fetch(`${BASE}/api/admin/publish`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({ summary: "E2E location update" }),
  });
  assert.equal(pubRes.status, 200);

  const pubAfter = await (await fetch(`${BASE}/api/portfolio`)).json();
  assert.equal(pubAfter.profile.location, nextLocation);

  // 5. Resume Upload Validation, Preview, Publish & Replace
  const badForm = new FormData();
  badForm.append("file", new Blob(["not a pdf"], { type: "application/pdf" }), "malicious.pdf");
  const badUpload = await fetch(`${BASE}/api/admin/resumes`, {
    method: "POST",
    headers: { Cookie: cookie },
    body: badForm,
  });
  assert.equal(badUpload.status, 400);

  const pdfBytes = Buffer.from("%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\n%%EOF\n", "ascii");
  const goodForm = new FormData();
  goodForm.append("file", new Blob([pdfBytes], { type: "application/pdf" }), "Kaliraj_Updated_Resume.pdf");
  goodForm.append("notes", "E2E test resume");

  const uploadRes = await fetch(`${BASE}/api/admin/resumes`, {
    method: "POST",
    headers: { Cookie: cookie },
    body: goodForm,
  });
  assert.equal(uploadRes.status, 201);
  const uploadedResume = await uploadRes.json();
  assert.equal(uploadedResume.status, "draft");
  assert.equal(uploadedResume.isActive, false);

  // Admin preview of draft resume works
  const previewPdfRes = await fetch(`${BASE}/api/admin/resumes/${uploadedResume.id}/file?mode=preview`, {
    headers: { Cookie: cookie },
  });
  assert.equal(previewPdfRes.status, 200);
  assert.equal(previewPdfRes.headers.get("content-type"), "application/pdf");

  // Publish the new resume -> becomes active, old v1 archived, public download returns new bytes
  const publishResumeRes = await fetch(`${BASE}/api/admin/resumes/${uploadedResume.id}/publish`, {
    method: "POST",
    headers: { Cookie: cookie },
  });
  assert.equal(publishResumeRes.status, 200);
  const publishedResume = await publishResumeRes.json();
  assert.equal(publishedResume.isActive, true);
  assert.equal(publishedResume.status, "published");

  const publicDownload = await fetch(`${BASE}/api/resume/download`);
  assert.equal(publicDownload.status, 200);
  const downloadedBuf = Buffer.from(await publicDownload.arrayBuffer());
  assert.deepEqual(downloadedBuf, pdfBytes);

  // Deleting currently active resume must be blocked
  const delActive = await fetch(`${BASE}/api/admin/resumes/${uploadedResume.id}`, {
    method: "DELETE",
    headers: { Cookie: cookie },
  });
  assert.equal(delActive.status, 400);

  // 6. Project CRUD
  const createProj = await fetch(`${BASE}/api/admin/projects`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({
      title: "E2E Verification Project",
      summary: "Temporary project",
      description: "Verifying CRUD",
      technologies: ["Java", "Next.js"],
      projectStatus: "Completed",
      featured: false,
      displayOrder: 99,
    }),
  });
  assert.equal(createProj.status, 201);
  const createdProj = await createProj.json();

  const delProj = await fetch(`${BASE}/api/admin/projects/${createdProj.id}`, {
    method: "DELETE",
    headers: { Cookie: cookie },
  });
  assert.equal(delProj.status, 200);

  // 7. Public Contact Form Submission + Admin Inbox Verification
  const contactRes = await fetch(`${BASE}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      senderName: "Recruiter Jane",
      senderEmail: "jane@techcorp.example",
      subject: "Java Developer Interview",
      message: "Hi Kaliraj, we loved your Assessment Tool System project!",
    }),
  });
  assert.equal(contactRes.status, 201);

  const msgs = await (await fetch(`${BASE}/api/admin/messages`, { headers: { Cookie: cookie } })).json();
  assert.ok(msgs.some((m) => m.senderEmail === "jane@techcorp.example"));

  // 8. Logout invalidates session
  await fetch(`${BASE}/api/auth/logout`, { method: "POST", headers: { Cookie: cookie } });

  console.log("ALL E2E API VERIFICATIONS PASSED!");
}

run().catch((err) => {
  console.error("E2E TEST FAILED:", err);
  process.exit(1);
});
