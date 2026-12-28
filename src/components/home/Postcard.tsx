import { Sprite } from "@/components/Sprite";

/** A postcard from the owner of the site. It is only a picture: the real ways to
 *  get in touch are the links beside it. */
export const Postcard = () => (
  <div className="postcard-box">
    <div className="postcard">
      <p className="postcard-note">
        Hello! Thank you for visiting. If something here made you curious, write to me. I would love to hear about it.
        <span>Darsh</span>
      </p>
      <span aria-hidden className="postcard-stamp">
        <Sprite name="stamp" px="var(--p)" ms={1100} />
      </span>
      <p className="postcard-address">
        <span>A curious visitor</span>
        <span>Somewhere online</span>
      </p>
    </div>
  </div>
);
