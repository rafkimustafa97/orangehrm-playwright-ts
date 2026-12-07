# CI Failure Analysis
Catatan analisis kegagalan run terjadwal. Baris mentah di
docs/CI_RELIABILITY_LOG.md tidak diubah.

## Run #12 (2026-12-05, schedule)
- Test: tests/ui/auth/forgot-password.spec.ts, TC 001 (@smoke),
  gagal di baris 21 (assertion heading
  "Reset Password link sent successfully"), pada percobaan pertama
  dan retry #1 (timeout 20000 ms).
- Bukti: error-context.md dan screenshot dari artefak run #12 -
  halaman saat gagal menampilkan heading "Reset password link was
  not sent" dengan teks "Your reset password link was not sent due
  to an error. Please contact your administrator to reset your
  password." (OrangeHRM OS 5.9.1).
- Interpretasi sementara: server demo membalas dengan status error
  aplikasi pada fitur pengiriman reset password. Penyebab di sisi
  server (mis. pengiriman email, pembatasan) TIDAK diketahui.
- Pembanding: test yang sama lulus di run #10 (cloud) dan di dua run
  lokal; 55 test lain di run #12 lulus.
- Klasifikasi di log: "Test Failure" (sesuai aturan
  scripts/record-ci-metrics.js; pesan error tidak cocok dengan
  NETWORK_OUTAGE_PATTERN). Substansinya: dugaan masalah sisi SUT.
- Status: sementara; satu sampel. Evaluasi ulang setelah 3-5 run
  terjadwal berikutnya.
- Tindakan pada test: belum ada (menunggu data).

## Run #13 (2026-12-06 03:22 UTC, schedule)
- Tanggal log: `2026-12-06 03:22` UTC (`Total: 56`, `Passed (1st Try): 55`,
  `Failed: 1`, `Duration: 171.7s`, `Status: FAIL`, `Failure Category: Test Failure`).
- Kegagalan terjadi pada test yang sama (`tests/ui/auth/forgot-password.spec.ts`,
  `TC 001` `@smoke`).
- Bukti `error-context.md` identik dengan Run #12: halaman `/auth/sendPasswordReset`
  menampilkan heading `"Reset password link was not sent"`; penyebab di sisi server
  tidak diketahui.

## Perubahan metodologi
- Mulai dari run **BERIKUTNYA** (setelah commit ini), apabila `TC 001` gagal karena
  halaman mengembalikan heading `"Reset password link was not sent"`, test tetap
  berstatus **FAIL** dengan penanda eksplisit `SUT_APPLICATION_ERROR` dan dicatat
  pada kolom `Failure Category` sebagai `"SUT Application Error"` (penyebab di sisi
  server tidak diketahui).
- Baris historis Run #12 dan Run #13 di `docs/CI_RELIABILITY_LOG.md` **TIDAK** diubah.

## Keputusan (2026-12-07)
- `TC 001` (legacy `TC - LP 003 / TC 001` di `tests/ui/auth/forgot-password.spec.ts`)
  dipindah dari `@smoke` ke `@external` dan dilewati (`skip`) bila halaman
  menampilkan `"Reset password link was not sent"` atau URL memuat
  `sendPasswordResetFailure`; test **TIDAK** dihapus.
- Bukti: Run #12, Run #13, dan uji manual di browser pemilik repo (URL
  `https://opensource-demo.orangehrmlive.com/web/index.php/auth/sendPasswordResetFailure`,
  halaman yang sama).
- Penyebab di sisi server tidak diketahui.
- Catatan: regex baris 20 (`/\/auth\/sendPasswordReset/`) cocok juga dengan URL
  `.../sendPasswordResetFailure` sehingga tidak membedakan sukses dan gagal;
  perubahan regex ditunda sampai URL sukses terverifikasi (URL sukses belum
  diketahui).
- Hasil run ke depan akan tampil `"1 skipped"` (bukan kegagalan) selama sistem
  demo tidak mendukung fitur ini; baris #12 dan #13 di `docs/CI_RELIABILITY_LOG.md`
  tidak diubah.
- `scripts/summarize-burn-in.js` diperbaiki agar test yang dilewati (`skipped`)
  tidak dihitung sebagai kegagalan percobaan pertama; data run #12 dan #13 tidak
  terpengaruh karena keduanya mencatat `Skipped = 0`.
