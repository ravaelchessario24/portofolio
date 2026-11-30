# Folder Audio Kenangan (`public/memories/audio/`)

Taruh potongan lagu format `.mp3` (disarankan durasi **20–35 detik**, ukuran **< 1,5 MB** per file) di folder ini sesuai nama file di `src/content/memories.json`:

| Foto (`caption`) | Nama File Audio |
| :--- | :--- |
| `S.Kom` | `sidang-skom.mp3` |
| `wisuda` | `wisuda.mp3` |
| `haha` | `commute.mp3` |
| `meditasi` | `meditasi.mp3` |
| `yes sir` | `kkn-desa.mp3` |
| `in love` | `keluarga.mp3` |
| `bhap` | `court-day.mp3` |
| `bandung` | `langit-siang.mp3` |
| `kuliah` | `kawan-kampus.mp3` |
| `masih disana` | `satu-angkatan.mp3` |

Setelah file `.mp3` dimasukkan, buka `src/content/memories.json`, sesuaikan `"song": { "title": "...", "artist": "..." }`, lalu ubah `"synthOnly": true` menjadi `"synthOnly": false` pada foto yang sudah memiliki file `.mp3`.
