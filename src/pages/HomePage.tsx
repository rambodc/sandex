import { Link } from "../components/Link";
import { PublicNav } from "../components/PublicNav";
import { SceneStage } from "../components/SceneStage";

export function HomePage() {
  return (
    <div className="stage">
      <SceneStage kind="home" blurred />
      <div className="shade" />
      <PublicNav path="/" />
      <section className="copy home">
        <h1>
          Subsurface heat,
          <br />
          rethought.
        </h1>
        <p className="lede">
          Sandex is a Calgary team working on a new way to warm and recover
          Alberta&apos;s oil sands.
        </p>
        <Link className="action" to="/contact">
          Get in touch
        </Link>
      </section>
    </div>
  );
}
