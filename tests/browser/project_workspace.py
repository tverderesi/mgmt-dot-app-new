"""Acceptance of the built browser-local checklist; disposable context only."""
import os
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

origin = os.environ.get("MGMT_BROWSER_ORIGIN", "http://127.0.0.1:4173").rstrip("/")
parsed = urlsplit(origin)
assert parsed.scheme == "http" and parsed.hostname == "127.0.0.1" and parsed.port
assert not (parsed.path or parsed.query or parsed.fragment or parsed.username)
launch = {}
if executable := os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE"):
    launch["executable_path"] = executable

website_key = "mgmt.app.sample.v1.tasks.website"
archive_key = "mgmt.app.sample.v1.tasks.archive"
original_title = "Synthetic project task"
revised_title = "Revisão fictícia do projeto"

with sync_playwright() as p:
    browser = p.chromium.launch(**launch)
    context = browser.new_context(locale="en-US", viewport={"width": 390, "height": 844}, color_scheme="dark")
    unexpected = []
    errors = []

    def local_only(route):
        request = route.request
        url = urlsplit(request.url)
        if request.method != "GET" or (url.scheme, url.netloc) != (parsed.scheme, parsed.netloc):
            unexpected.append((request.method, request.url))
            route.abort()
        else:
            route.continue_()

    context.route("**/*", local_only)
    page = context.new_page()
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(origin + "/")
    page.locator("a[href='/?project=website']").press("Enter")
    expect(page.get_by_role("heading", name="Studio website")).to_be_visible()
    expect(page.get_by_text("Task changes are saved in this browser only.")).to_be_visible()
    expect(page.get_by_text("1 of 3 tasks completed")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth") == 390
    name = page.get_by_role("textbox", name="Task name", exact=True)
    add = page.get_by_role("button", name="Add task", exact=True)
    expect(add).to_be_disabled()
    name.fill("   ")
    expect(add).to_be_disabled()
    name.fill(f"  {original_title}  ")

    # Fail exactly this synthetic project's storage write; don't modify app code.
    def deny_write():
        page.evaluate("""key => {
            window.syntheticSetItem = Storage.prototype.setItem;
            Storage.prototype.setItem = function(k, value) {
                if (k === key) throw new Error('Synthetic local write failure');
                return window.syntheticSetItem.call(this, k, value);
            };
        }""", website_key)

    def restore_write():
        page.evaluate("""() => {
            Storage.prototype.setItem = window.syntheticSetItem;
            delete window.syntheticSetItem;
        }""")

    deny_write()
    add.click()
    expect(page.get_by_role("alert")).to_have_text("Could not save the task. Try again.")
    expect(name).to_have_value(f"  {original_title}  ")
    expect(page.get_by_role("checkbox", name=original_title)).to_have_count(0)
    expect(page.get_by_text("1 of 3 tasks completed")).to_be_visible()
    assert page.evaluate("key => localStorage.getItem(key)", website_key) is None
    restore_write()
    add.click()
    task = page.get_by_role("checkbox", name=original_title, exact=True)
    expect(task).not_to_be_checked()
    expect(name).to_have_value("")
    expect(page.get_by_text("1 of 4 tasks completed")).to_be_visible()
    task.click()
    expect(task).to_be_checked()
    expect(page.get_by_text("2 of 4 tasks completed")).to_be_visible()
    previous = page.evaluate("key => localStorage.getItem(key)", website_key)
    records = page.evaluate("key => JSON.parse(localStorage.getItem(key))", website_key)
    assert len(records) == 4 and len({record["id"] for record in records}) == 4
    assert records[-1]["title"] == original_title and records[-1]["done"] is True

    trigger = page.get_by_role("button", name=f"Rename: {original_title}", exact=True)
    trigger.press("Enter")
    editor = page.locator(".task-rename-form").get_by_role("textbox", name="Task name")
    expect(editor).to_be_focused()
    editor.fill("Unsaved draft")
    editor.press("Escape")
    expect(trigger).to_be_focused()
    assert page.evaluate("key => localStorage.getItem(key)", website_key) == previous
    trigger.click()
    editor.fill(f"  {revised_title}  ")
    deny_write()
    page.get_by_role("button", name="Save task", exact=True).click()
    expect(page.get_by_role("alert")).to_have_text("Could not save the task. Try again.")
    expect(editor).to_have_value(f"  {revised_title}  ")
    expect(task).to_be_checked()
    assert page.evaluate("key => localStorage.getItem(key)", website_key) == previous
    restore_write()
    page.get_by_role("button", name="Save task", exact=True).click()
    expect(page.get_by_role("button", name=f"Rename: {revised_title}", exact=True)).to_be_focused()
    expect(page.get_by_text("2 of 4 tasks completed")).to_be_visible()
    expected = [*records[:-1], {**records[-1], "title": revised_title}]
    assert page.evaluate("key => JSON.parse(localStorage.getItem(key))", website_key) == expected
    page.reload()
    renamed = page.get_by_role("checkbox", name=revised_title, exact=True)
    expect(renamed).to_be_checked()
    renamed.click()
    expect(renamed).not_to_be_checked()
    expect(page.get_by_text("1 of 4 tasks completed")).to_be_visible()
    page.reload()
    expect(renamed).not_to_be_checked()

    # Another project uses its own storage, even with identical seed task IDs.
    final_bytes = page.evaluate("key => localStorage.getItem(key)", website_key)
    page.goto(origin + "/?project=archive")
    expect(page.get_by_role("heading", name="Print archive")).to_be_visible()
    expect(page.get_by_role("checkbox", name="List the print editions")).to_be_checked()
    expect(page.get_by_role("checkbox", name=revised_title)).to_have_count(0)
    assert page.evaluate("key => localStorage.getItem(key)", archive_key) is None
    page.evaluate("key => localStorage.setItem(key, '{invalid synthetic JSON')", archive_key)
    page.reload()
    expect(page.get_by_text("1 of 3 tasks completed")).to_be_visible()
    assert page.evaluate("key => localStorage.getItem(key)", website_key) == final_bytes
    page.goto(origin + "/?project=missing")
    expect(page.get_by_role("heading", name="Project not found")).to_be_visible()
    expect(page.get_by_role("checkbox")).to_have_count(0)
    page.goto(origin + "/?project=website")
    expect(renamed).not_to_be_checked()

    # This is browser-local fixture scope, not a real shared account.
    clean = browser.new_context(locale="en-US")
    clean.route("**/*", local_only)
    other = clean.new_page()
    other.on("pageerror", lambda error: errors.append(str(error)))
    other.goto(origin + "/?project=website")
    expect(other.get_by_text("1 of 3 tasks completed")).to_be_visible()
    expect(other.get_by_role("checkbox", name=revised_title)).to_have_count(0)
    assert not unexpected, unexpected
    assert not errors, errors
    clean.close()
    context.close()
    browser.close()

print("Built local project: add, failure recovery, rename/cancel, progress, reload and project/browser isolation passed")
