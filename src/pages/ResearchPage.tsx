import { Link } from "../components/Link";
import { PublicNav } from "../components/PublicNav";
import { SceneStage } from "../components/SceneStage";

export function ResearchPage() {
  return (
    <div className="stage stage-scroll">
      <SceneStage kind="research" blurred />
      <PublicNav path="/research" />
      <section className="copy" style={{ marginLeft: "auto", marginRight: 88 }}>
        <h1>
          Tested in the rock,
          <br />
          before the field.
        </h1>
        <p className="lede">
          Before anything goes downhole, the idea has to hold up in oil sand
          itself. Our research moves from the benchtop outward, one careful step
          at a time.
        </p>
        <ul className="focus">
          <li>
            <h2>Benchtop core testing</h2>
            <p>
              Oil-sand cores are warmed under controlled conditions so we can
              watch how heat and fluids actually behave.
            </p>
          </li>
          <li>
            <h2>Thermal and fluid-mobility modelling</h2>
            <p>
              Models of heat flow and bitumen movement help us understand how a
              warmed zone grows around a well.
            </p>
          </li>
          <li>
            <h2>Downhole hardware engineering</h2>
            <p>
              We are engineering the equipment that would deliver energy from
              within the well itself.
            </p>
          </li>
          <li>
            <h2>Alberta labs and drilling specialists</h2>
            <p>
              We work with laboratories and drilling specialists in Alberta to
              test our assumptions against real practice.
            </p>
          </li>
        </ul>
        <Link className="action" to="/contact">
          Get in touch
        </Link>
      </section>
    </div>
  );
}
