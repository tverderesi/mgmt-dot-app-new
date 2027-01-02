"""Manual browser acceptance test for the opt-in loopback checklist server."""
import os
from urllib.parse import urlsplit
from playwright.sync_api import expect, sync_playwright

origin = os.environ.get("MGMT_REHEARSAL_ORIGIN", "http://127.0.0.1:5173")
assert urlsplit(origin).hostname == "127.0.0.1", "The test only uses loopback"
path = "/__fixture/project-tasks"
launch = {}
if executable := os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE"):
    launch["executable_path"] = executable

with sync_playwright() as p:
    browser = p.chromium.launch(**launch)
    desktop = browser.new_context(locale="en-US")
    phone = browser.new_context(
        locale="en-US", viewport={"width": 390, "height": 844}, color_scheme="dark"
    )
    first = desktop.new_page()
    second = phone.new_page()
    writes = []

    def observe(request):
        if path in request.url and "mutation Save" in (request.post_data or ""):
            writes.append(request.post_data)

    first.on("request", observe)
    first.goto(origin + "/?project=website")
    second.goto(origin + "/?project=website")
    expect(second.get_by_text("Sketch the navigation")).to_be_visible()
    expect(first.get_by_text("Fictional tasks are saved until the test server stops.")).to_be_visible()
    first.get_by_role("textbox", name="Task name").fill("Fictional launch check")
    first.get_by_role("button", name="Add task").click()
    expect(first.get_by_role("checkbox", name="Fictional launch check")).not_to_be_checked()
    expect(second.get_by_role("checkbox", name="Prepare project imagery")).not_to_be_checked()

    # Second context opened revision 0. Its stale write must not disappear into a replay.
    second.get_by_role("checkbox", name="Prepare project imagery").click()
    expect(second.get_by_role("button", name="Refresh checklist")).to_be_visible()
    expect(second.get_by_role("checkbox", name="Prepare project imagery")).not_to_be_checked()
    second.get_by_role("button", name="Refresh checklist").click()
    expect(second.get_by_role("checkbox", name="Fictional launch check")).to_be_visible()
    expect(second.get_by_role("checkbox", name="Prepare project imagery")).not_to_be_checked()
    second.get_by_role("checkbox", name="Prepare project imagery").click()
    expect(second.get_by_role("checkbox", name="Prepare project imagery")).to_be_checked()

    first.reload()
    expect(first.get_by_role("checkbox", name="Prepare project imagery")).to_be_checked()
    first.get_by_role("button", name="Rename: Fictional launch check").click()
    editor = first.get_by_role("textbox", name="Task name").first
    expect(editor).to_be_focused()
    editor.fill("Verified launch check")
    editor.press("Enter")
    expect(first.get_by_role("button", name="Rename: Verified launch check")).to_be_focused()
    first.reload()
    expect(first.get_by_role("checkbox", name="Verified launch check")).to_be_visible()
    assert len(writes) == 2, writes
    for page in (first, second):
        assert page.evaluate("Object.keys(localStorage).filter(k => k.startsWith('mgmt.app.sample.v1.tasks.'))") == []
    second.goto(origin + "/?project=archive")
    expect(second.get_by_text("Project not found")).to_be_visible()
    expect(second.get_by_text("List the print editions")).to_have_count(0)
    assert second.request.post(origin + path, data={
        "query": "query { projectTasks(projectId: \"website\") { revision } }",
        "variables": {},
    }).status == 403

    # The two competing contexts are no longer needed. Release their renderer
    # resources before the independent locale checks; the fixture server stays live.
    desktop.close()
    phone.close()

    for locale, note in (
        ("pt-BR", "As tarefas fictícias ficam salvas até o servidor de teste parar."),
        ("es", "Las tareas ficticias se guardan hasta que se detiene el servidor de prueba."),
    ):
        page = browser.new_page(locale=locale, viewport={"width": 390, "height": 844})
        page.goto(origin + "/?project=website")
        expect(page.get_by_text(note)).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth") == 390
        page.close()
    browser.close()
print("GraphQL browser rehearsal passed: add, stale denial, explicit refresh, check, rename, reload and owner denial")
