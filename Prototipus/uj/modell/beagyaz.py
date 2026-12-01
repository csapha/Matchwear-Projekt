# A babu.glb-t JavaScript fájlba ágyazza (babu-adat.js), hogy az oldal szerver nélkül,
# fájlként megnyitva is be tudja tölteni a modellt.
# Futtatás a modell mappában, ha a babu.glb változott:  python beagyaz.py
import base64, pathlib
mappa = pathlib.Path(__file__).parent
adat = base64.b64encode((mappa / "babu.glb").read_bytes()).decode("ascii")
(mappa / "babu-adat.js").write_text(
    "// A babu.glb base64-ben. Ne szerkeszd kézzel: a beagyaz.py készíti.\n"
    "window.BABU_GLB = \"" + adat + "\";\n", encoding="utf-8")
print("babu-adat.js:", round(len(adat) / 1024), "kB")
