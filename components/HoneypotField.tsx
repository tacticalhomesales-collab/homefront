import { forwardRef } from "react";

const HoneypotField = forwardRef<HTMLInputElement>(function HoneypotField(_, ref) {
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", height: 0, overflow: "hidden" }}>
      <label>
        Company website
        <input ref={ref} name="company_website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
});

export default HoneypotField;
