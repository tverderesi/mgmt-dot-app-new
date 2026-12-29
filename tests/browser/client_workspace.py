"""Browser acceptance for the built, local-only client workspace."""
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

origin = os.environ.get("MGMT_BROWSER_ORIGIN", "http://127.0.0.1:4173")
assert urlsplit(origin).hostname == "127.0.0.1", "Only use the disposable loopback app"
launch = {}
if executable := os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE"):
    launch["executable_path"] = executable

with sync_playwright() as p:
    browser = p.chromium.launch(**launch)
    for locale, width, theme, action, missing, rename, field, save, cancel, failure in (
        ("en-US", 1200, "light", "Open client Northline Studio", "Client not found", "Rename client", "Client name", "Save client", "Cancel", "Could not save the client. Try again."),
        ("pt-BR", 360, "dark", "Abrir cliente Northline Studio", "Cliente não encontrado", "Renomear cliente", "Nome do cliente", "Salvar cliente", "Cancelar", "Não foi possível salvar o cliente. Tente novamente."),
        ("es", 390, "light", "Abrir cliente Northline Studio", "Cliente no encontrado", "Renombrar cliente", "Nombre del cliente", "Guardar cliente", "Cancelar", "No se pudo guardar el cliente. Inténtalo de nuevo."),
    ):
        context = browser.new_context(locale=locale, viewport={"width": width, "height": 840}, color_scheme=theme)
        context.add_init_script("localStorage.setItem('vite-ui-theme', 'system')")
        page = context.new_page()
        requests = []
        page.on("request", lambda request: requests.append((request.method, request.url)))
        page.goto(origin + "/")
        link = page.get_by_role("link", name=action, exact=True)
        expect(link).to_be_visible(timeout=4000)
        page.keyboard.press("Tab")
        expect(page.get_by_role("link").first).to_be_focused()
        page.keyboard.press("Enter")
        expect(page.get_by_role("main")).to_be_focused()
        for _ in range(10):
            page.keyboard.press("Tab")
            if link.evaluate("(el) => el === document.activeElement"):
                break
        expect(link).to_be_focused()
        page.keyboard.press("Enter")
        expect(page).to_have_url(origin + "/?client=studio")
        expect(page.get_by_role("heading", name="Northline Studio")).to_be_visible()
        expect(page.get_by_role("heading", name="Studio website")).to_be_visible()
        expect(page.get_by_text("Print archive")).to_have_count(0)
        assert page.evaluate("document.documentElement.classList.contains('dark')") == (theme == "dark")
        assert page.evaluate("document.documentElement.scrollWidth") == width
        assert "pattern.svg" in page.locator(".workspace-banner").evaluate(
            "(element) => getComputedStyle(element).backgroundImage"
        )
        if directory := os.environ.get("MGMT_SCREENSHOTS"):
            page.screenshot(path=str(Path(directory) / f"client-workspace-{locale}-{theme}.png"))
        page.reload()
        expect(page.get_by_role("heading", name="Studio website")).to_be_visible()
        page.locator("a[href='/?project=website']").press("Enter")
        expect(page).to_have_url(origin + "/?project=website")
        expect(page.get_by_role("heading", name="Studio website")).to_be_visible()
        page.go_back()
        expect(page.get_by_role("heading", name="Northline Studio")).to_be_visible()
        page.goto(origin + "/?client=missing")
        expect(page.get_by_role("heading", name=missing)).to_be_visible()
        expect(page.get_by_text("Studio website")).to_have_count(0)
        page.goto(origin + "/?client=paper")
        expect(page.get_by_role("heading", name="Print archive")).to_be_visible()
        expect(page.get_by_text("Studio website")).to_have_count(0)
        assert page.evaluate("Object.keys(localStorage).filter(k => k.startsWith('mgmt.app.sample.v1.tasks.'))") == []
        page.goto(origin + "/?client=studio")
        trigger = page.get_by_role("button", name=rename, exact=True)
        trigger.press("Enter")
        editor = page.get_by_role("textbox", name=field, exact=True)
        save_button = page.get_by_role("button", name=save, exact=True)
        expect(editor).to_be_focused()
        expect(editor).to_have_value("Northline Studio")
        expect(save_button).to_be_disabled()
        editor.fill("   ")
        expect(save_button).to_be_disabled()
        editor.fill("Unsaved change")
        editor.press("Escape")
        expect(trigger).to_be_focused()
        expect(page.get_by_role("heading", name="Northline Studio")).to_be_visible()
        assert page.evaluate("Object.keys(localStorage).filter(k => k.startsWith('mgmt.app.sample.v1.client-name.'))") == []

        trigger.click()
        editor.fill("Another unsaved change")
        page.get_by_role("button", name=cancel, exact=True).click()
        expect(trigger).to_be_focused()
        expect(page.get_by_role("heading", name="Northline Studio")).to_be_visible()

        trigger.click()
        editor.fill("  Atelier São Paulo  ")
        assert page.evaluate("document.documentElement.scrollWidth") == width
        page.evaluate("""() => {
            window.originalSetItem = Storage.prototype.setItem;
            Storage.prototype.setItem = function(key, value) {
                if (key.startsWith('mgmt.app.sample.v1.client-name.')) throw new Error('Test write denied');
                return window.originalSetItem.call(this, key, value);
            };
        }""")
        save_button.click()
        expect(page.get_by_role("alert")).to_have_text(failure)
        expect(editor).to_have_value("  Atelier São Paulo  ")
        expect(page.get_by_role("heading", name="Northline Studio")).to_be_visible()
        expect(save_button).to_be_enabled()
        page.evaluate("() => { Storage.prototype.setItem = window.originalSetItem; }")
        save_button.click()
        expect(page.get_by_role("heading", name="Atelier São Paulo")).to_be_visible()
        expect(trigger).to_be_focused()
        expect(page.get_by_role("heading", name="Studio website")).to_be_visible()
        expect(page.get_by_text("Print archive")).to_have_count(0)
        page.reload()
        expect(page.get_by_role("heading", name="Atelier São Paulo")).to_be_visible()
        page.locator("a[href='/?project=website']").click()
        expect(page.locator(".workspace-banner p")).to_have_text("Atelier São Paulo")
        page.goto(origin + "/")
        expect(page.get_by_role("heading", name="Atelier São Paulo")).to_be_visible()
        expect(page.get_by_role("heading", name="Paper House")).to_be_visible()
        expect(page.get_by_text("Atelier São Paulo", exact=True)).to_have_count(2)
        page.goto(origin + "/?client=paper")
        expect(page.get_by_role("heading", name="Paper House")).to_be_visible()
        expect(page.get_by_role("heading", name="Print archive")).to_be_visible()
        assert page.evaluate("Object.keys(localStorage).filter(k => k.startsWith('mgmt.app.sample.v1.client-name.'))") == ["mgmt.app.sample.v1.client-name.studio"]
        assert page.evaluate("Object.keys(localStorage).filter(k => k.startsWith('mgmt.app.sample.v1.tasks.'))") == []
        assert all(method == "GET" and urlsplit(url).netloc == urlsplit(origin).netloc for method, url in requests), requests
        context.close()
    browser.close()
print("Client navigation, rename, cancel, denied-write retry, isolation and reload passed in English, Portuguese, and Spanish")
