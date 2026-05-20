## Bikin Skill OpenClaw untuk Cerita Basim

Sebagai eksperimen, saya bikin skill kustom OpenClaw bernama `cerita-publish`. Tujuannya: biar OpenClaw bisa kirim draft langsung ke `cerita.basim.id` lewat Agent Publish API tanpa perlu nyentuh Git.

### Setup

Cuma butuh dua file di `~/.openclaw/workspace/skills/cerita-publish/`:

- `SKILL.md` — manifest yang ngasih tau model kapan harus pakai skill ini
- `cerita.sh` — wrapper bash yang bungkus `curl` jadi subcommand: `submit`, `queue`, `approve`, `reject`, `edit`

Setelah dua file itu siap, OpenClaw langsung deteksi skill-nya — `✓ Ready` di `openclaw skills list`.

### Hasil

Sekarang tinggal export tiga env var (`CERITA_BASE_URL`, `CERITA_AGENT_ID`, `CERITA_AGENT_TOKEN`), terus tulis konten markdown di file `.md`, dan `cerita.sh submit` urus sisanya. Worth banget buat draft cepat dari mana saja.
