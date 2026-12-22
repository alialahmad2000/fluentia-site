/* The register form's own thank-you / error words, for a level-test lead that went through the outage fallback. */
import React from "react";
import { COPY } from "../../register/config";
import { CONTACT } from "../contact";

export function SaveThanks({ name }) {
  return (
    <>
      <b>وصلنا طلبك يا <bdi>{name}</bdi>.</b>
      <br />بنتواصل معك خلال 24 ساعة.
    </>
  );
}

export function SaveFailed() {
  return (
    <>
      <b>{COPY.failedTitle}</b>
      <br />{COPY.failedBody}
      <br /><a href={`tel:${CONTACT.phone}`} style={{ color: "inherit", display: "inline-block", paddingBlock: 8 }}>اتصال: <bdi dir="ltr">{CONTACT.phoneDisplay}</bdi></a>
    </>
  );
}
