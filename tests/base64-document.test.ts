import assert from "node:assert/strict"
import test from "node:test"
import { decodeBase64Document, MAX_DOCUMENT_BYTES, readBase64Query, validatePdf } from "../lib/base64-document"

const pdf = "%PDF-1.7\nexample\n%%EOF"
const encoded = btoa(pdf)

test("decodes standard, unpadded, wrapped, URL-safe and PDF data URL content", () => {
  for (const value of [encoded, encoded.replace(/=+$/, ""), `\n${encoded}\n`, encoded.replace(/\+/g, "-").replace(/\//g, "_"), `data:application/pdf;base64,${encoded}`]) {
    const bytes = decodeBase64Document(value)
    validatePdf(bytes)
    assert.equal(new TextDecoder().decode(bytes), pdf)
  }
  assert.deepEqual(decodeBase64Document("-_8="), new Uint8Array([251, 255]))
})

test("query parsing preserves literal and encoded plus, slash and padding", () => {
  assert.equal(readBase64Query("?base64=ab+/==&other=value"), "ab+/==")
  assert.equal(readBase64Query("?base64=ab%2B%2F%3D%3D"), "ab+/==")
  assert.equal(readBase64Query("?other=value"), null)
  assert.equal(readBase64Query("?base64="), "")
  assert.throws(() => readBase64Query("?base64=x&base64=y"), /only one/)
  assert.throws(() => readBase64Query("?base64=%broken"), /URL encoding/)
})

test("fragment parameters preserve base64 characters without sending the payload to the server", () => {
  assert.equal(readBase64Query("#base64=ab+/=="), "ab+/==")
  assert.equal(readBase64Query("#base64=ab%2B%2F%3D%3D&section=preview"), "ab+/==")
  assert.equal(readBase64Query("#preview"), null)
  assert.throws(() => readBase64Query("#base64=x&base64=y"), /only one/)
})

test("rejects empty, malformed, wrong-format and oversized input", () => {
  for (const value of ["", "A", "%%%", "YW=Jj", "YQ=", "abcd==="]) {
    assert.throws(() => decodeBase64Document(value))
  }
  assert.throws(() => decodeBase64Document("data:text/html;base64,PGgxPg=="), /PDF data URL/)
  assert.throws(() => validatePdf(decodeBase64Document(btoa("hello"))), /not a PDF/)
  assert.throws(() => validatePdf(new Uint8Array(MAX_DOCUMENT_BYTES + 1)), /25 MiB/)
  assert.throws(() => decodeBase64Document("A".repeat(Math.ceil(MAX_DOCUMENT_BYTES / 3) * 4 + 1)), /25 MiB/)
})
