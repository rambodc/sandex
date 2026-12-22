import { Link } from "../components/Link";
import { PublicNav } from "../components/PublicNav";
import { SceneStage } from "../components/SceneStage";

export function ApproachPage() {
  return (
    <div className="stage stage-scroll">
      <SceneStage kind="approach" blurred />
      <div className="shade" />
      <PublicNav path="/approach" />
      <section className="copy">
        <h1>
          Heat, delivered
          <br />
          where the oil is.
        </h1>
        <p className="lede">
          Much of Alberta&apos;s oil sands production relies on large volumes of
          steam raised at the surface and sent underground. We are exploring a
          different place to put the energy.
        </p>
        <div className="prose">
          <p>
            Our approach moves the source of heat into the reservoir itself.
            Energy is delivered locally, along the horizontal wells that already
            reach the bitumen, so warmth is applied where it is needed rather
            than carried down from above.
          </p>
          <p>
            The hope is a more focused use of energy, with less infrastructure at
            the surface and a smaller footprint on the land. It is an early idea,
            and we are testing it carefully before drawing conclusions.
          </p>
          <p>
            We are working through it alongside the operators, researchers and
            drilling specialists who know these formations best.
          </p>
        </div>
        <Link className="action" to="/contact">
          Get in touch
        </Link>
      </section>
    </div>
  );
}
