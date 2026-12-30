import Link from "next/link";

const modules = [
  ["Overview", "Store status and recent activity"],
  ["Products", "Catalog, translations, and variants"],
  ["Collections", "Editorial collections and scene zones"],
  ["Inventory", "Stock, reservations, and movements"],
  ["Orders", "COD verification and fulfillment"],
  ["Customers", "Accounts, addresses, and order history"],
  ["Media", "Cloudinary or S3 asset assignments"],
  ["3D assets", "GLB/GLTF uploads and hotspots"],
  ["Discounts", "Coupons and campaign rules"],
  ["Content", "Homepage, translations, and policies"],
  ["Analytics", "Consent-aware store reporting"],
  ["Settings", "Shipping zones and integrations"],
];

export default function AdminPage() {
  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-wordmark" href="/admin">TIUCI</Link>
        <nav aria-label="Admin navigation">
          {modules.map(([name]) => (
            <span key={name}>{name}</span>
          ))}
        </nav>
      </aside>
      <section className="admin-content">
        <header>
          <div>
            <p className="eyebrow">TIUCI ADMIN</p>
            <h1 className="editorial">Overview</h1>
          </div>
          <span>Production foundation</span>
        </header>
        <div className="admin-grid">
          {[
            ["Catalog", "Not connected"],
            ["Orders", "Not connected"],
            ["Inventory", "Not connected"],
            ["Database", process.env.DATABASE_URL ? "Configured" : "Not configured"],
          ].map(([label, value]) => (
            <article key={label}>
              <p>{label}</p>
              <strong>{value}</strong>
            </article>
          ))}
        </div>
        <section className="admin-modules">
          <p className="eyebrow">MANAGEMENT MODULES</p>
          {modules.map(([name, description]) => (
            <article key={name}>
              <h2>{name}</h2>
              <p>{description}</p>
              <span>Pending implementation</span>
            </article>
          ))}
        </section>
      </section>
    </main>
  );
}
