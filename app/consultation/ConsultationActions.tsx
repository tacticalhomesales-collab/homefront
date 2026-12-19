"use client";

import { detectSmsPlatform, smsHref, SMS_DRAFTS, type SmsOffer } from "@/lib/smsLink";
import { trackContactAction } from "@/lib/contactTracking";
import { ChatBubbleIcon, PhoneHandsetIcon } from "@/components/site/HomeIcons";

export default function ConsultationActions({ offer }: { offer: SmsOffer }) {
  const draft = SMS_DRAFTS[offer];
  return (
    <div data-hf-contact-cta="" data-sms-offer={offer} data-sms-body={draft}>
      <div className="grid grid-cols-2 gap-2">
        <a
          href={smsHref(draft)}
          data-hf-text-us=""
          aria-describedby="sms-draft-note"
          onClick={(event) => {
            event.currentTarget.href = smsHref(draft, detectSmsPlatform());
            trackContactAction("sms");
          }}
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[#1d6fa5] px-3 text-[13px] font-bold whitespace-nowrap text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <ChatBubbleIcon />
          Text us
        </a>
        <a
          href="tel:+14424368161"
          onClick={() => trackContactAction("call")}
          aria-label="Call (442) 436-8161"
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-white px-3 text-[13px] font-bold whitespace-nowrap text-[#14233a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <PhoneHandsetIcon />
          Call us
        </a>
      </div>
      <p id="sms-draft-note" className="sr-only">
        Opens your Messages app with a draft you can edit.
      </p>
    </div>
  );
}
