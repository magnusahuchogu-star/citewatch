export default function AnnotationMarker({ annotation }) {
  if (!annotation) return null;
  if (annotation.type === 'pin') {
    return <div className="anno-pin" style={{ left: annotation.x + '%', top: annotation.y + '%' }} />;
  }
  if (annotation.type === 'box') {
    return (
      <div
        className="anno-box"
        style={{
          left: Math.min(annotation.x, annotation.x + annotation.w) + '%',
          top: Math.min(annotation.y, annotation.y + annotation.h) + '%',
          width: Math.abs(annotation.w) + '%',
          height: Math.abs(annotation.h) + '%',
        }}
      />
    );
  }
  return null;
}
