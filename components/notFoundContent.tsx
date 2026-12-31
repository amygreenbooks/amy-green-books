import Link from "next/link";

export default function NotFoundContent() {
  return (
    <div className="ph4">
      <div className="measure center mt6 mb6 tc">
        <h1 className="db primary f2 b lh-title mb1 serif">Not Found</h1>
        <p className="mid-gray lh-title">Could not find requested resource</p>
        <Link href="/" className="btn raise">
          Return home
        </Link>
      </div>
    </div>
  );
}
