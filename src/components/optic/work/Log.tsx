import o from "../optic.module.css";
import s from "./log.module.css";

/*
 * Three calls of the sandbox run, copied character for character from the
 * capture of the request log (signpro-dev-requests-desktop; the link opens
 * it) and set as type, so the call that failed can be read from a chair. The
 * calls before and after it stand back. A phone leaves out the masked key.
 */
const CALLS = [
  { status: 200, method: "GET", path: "/v1/events", took: "23ms", at: "10:02:48", id: "req_1bd38b1024c3414f9af860c7b634fda3" },
  { status: 404, method: "GET", path: "/v1/agreements/{id}", took: "10ms", at: "10:02:47", id: "req_e7a12d04993f42548a9db0d4de4a25cc", error: "agreement_not_found" },
  { status: 201, method: "POST", path: "/v1/webhook_endpoints", took: "42ms", at: "10:02:46", id: "req_60f2d18860e749c281a67ee4bcd4407a" },
];

export function Log({ title, says }: { title: string; says: string }) {
  return (
    <>
      <div className={o.wrap}>
        <h2 id="log-title" className={`${o.headline} ${s.title}`}>
          {title}
        </h2>
      </div>
      <ol role="list" aria-label="Three calls from the request log" className={s.log}>
        {CALLS.map((c) => (
          <li key={c.id} data-failed={c.error ? "" : undefined}>
            <div className={`${o.code} ${s.call}`}>
              <span className={s.status}>{c.status}</span>
              <span>{c.method}</span>
              <span className={s.path}>{c.path}</span>
              {c.error && <span className={s.error}>{c.error}</span>}
              <span className={s.took}>{c.took}</span>
              <span className={s.rest}>
                <span className={s.key} aria-hidden="true">
                  sk_test_••••••
                </span>
                <span>{c.at}</span>
                <span className={s.id}>{c.id}</span>
              </span>
            </div>
            {c.error && (
              <p className={`${o.lede} ${s.says}`}>
                {says}{" "}
                <a href="#screen-requests" className={o.link}>
                  See the screen
                </a>
              </p>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}
