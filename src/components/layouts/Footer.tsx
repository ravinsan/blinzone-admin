export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="flex flex-col items-center justify-between gap-2 px-4 py-5 text-sm text-slate-500 sm:flex-row sm:px-6">
        <p>
          © {new Date().getFullYear()}{" "}
          <span className="font-semibold text-slate-700">
            Blinzone
          </span>
          . All rights reserved.
        </p>

        <div className="flex items-center gap-4">
          <button
            type="button"
            className="transition hover:text-blue-600"
          >
            Privacy Policy
          </button>

          <button
            type="button"
            className="transition hover:text-blue-600"
          >
            Terms & Conditions
          </button>
        </div>
      </div>
    </footer>
  );
}