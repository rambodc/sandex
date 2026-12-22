import { useState, type FormEvent } from "react";
import { PublicNav } from "../components/PublicNav";
import { SceneStage } from "../components/SceneStage";

export function ContactPage() {
  const [sent, setSent] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
  }

  return (
    <div className="stage stage-scroll">
      <SceneStage kind="contact" />
      <PublicNav path="/contact" />
      <div className="contact-layout">
        <section>
          <h1>
            Start a
            <br />
            conversation.
          </h1>
          <p className="lede">
            We welcome inquiries from operators, drilling and completions
            partners, research labs and strategic backers who want to understand
            the work and explore working together.
          </p>
          <div className="studio">
            <p>Calgary, Alberta</p>
            <p>Sandex</p>
          </div>
        </section>
        <section className="panel">
          <h2>Send an inquiry</h2>
          {sent ? (
            <p className="notice">
              Thank you. We will read your note and reply if there is a fit.
            </p>
          ) : (
            <form onSubmit={submit}>
              <div className="row">
                <div className="field">
                  <label htmlFor="name">Name</label>
                  <input id="name" name="name" type="text" autoComplete="name" />
                </div>
                <div className="field">
                  <label htmlFor="organization">Organization</label>
                  <input
                    id="organization"
                    name="organization"
                    type="text"
                    autoComplete="organization"
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" autoComplete="email" />
              </div>
              <div className="field">
                <label htmlFor="message">Message</label>
                <textarea id="message" name="message" />
              </div>
              <button className="send" type="submit">
                Send inquiry
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
