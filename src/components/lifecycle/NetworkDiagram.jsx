/**
 * A simple two-node diagram (browser ↔ server) with an optional animated
 * packet traveling between them. `beats` lets a step play several packets
 * in sequence (e.g. a TCP handshake) by giving each its own animation delay.
 *
 * beats: [{ key, label, direction: 'toServer' | 'toClient', delay, status }]
 * status: 'pending' | 'ok' | 'error' | 'muted'
 */
export default function NetworkDiagram({ clientLabel, serverLabel, beats = [], caption, dimmed }) {
  return (
    <div className={`network-diagram${dimmed ? ' network-diagram--dimmed' : ''}`}>
      <div className="network-diagram__track">
        <div className="network-diagram__node">
          <span className="network-diagram__node-dot" />
          {clientLabel}
        </div>

        <div className="network-diagram__line">
          {beats.map((beat) => (
            <span
              key={beat.key}
              className={`network-diagram__packet network-diagram__packet--${beat.direction} network-diagram__packet--${
                beat.status || 'pending'
              }`}
              style={{ animationDelay: `${beat.delay || 0}ms` }}
            >
              {beat.label}
            </span>
          ))}
        </div>

        <div className="network-diagram__node">
          <span className="network-diagram__node-dot" />
          {serverLabel}
        </div>
      </div>
      {caption && <p className="network-diagram__caption">{caption}</p>}
    </div>
  );
}
