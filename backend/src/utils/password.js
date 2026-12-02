const COMMON = ['password', 'admin', 'qwerty', '123456', 'portfolio', 'letmein', 'welcome'];

/** Mengembalikan daftar masalah kekuatan password (array kosong = kuat). */
export function passwordProblems(password, username = '') {
  const p = String(password || '');
  const problems = [];
  if (p.length < 12) problems.push('minimal 12 karakter');
  if (p.length > 128) problems.push('maksimal 128 karakter');
  if (!/[a-z]/.test(p)) problems.push('mengandung huruf kecil');
  if (!/[A-Z]/.test(p)) problems.push('mengandung huruf besar');
  if (!/[0-9]/.test(p)) problems.push('mengandung angka');
  if (!/[^A-Za-z0-9]/.test(p)) problems.push('mengandung simbol');
  const lower = p.toLowerCase();
  if (username && lower.includes(String(username).toLowerCase())) problems.push('tidak boleh memuat username');
  if (COMMON.some((w) => lower.includes(w))) problems.push('tidak boleh memuat kata umum (password, admin, 123456, dll)');
  return problems;
}

export const BCRYPT_ROUNDS = 12;
