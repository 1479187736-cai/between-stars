export function PortraitArt({ hue = 0 }: { hue?: number }) {
  return <div className="portrait-art" aria-hidden="true">
    <div className="star-orbit" />
    <img className="pop-star" style={{ filter: 'hue-rotate(' + hue + 'deg)' }} src="/pop-star.webp" alt="" fetchPriority="high" />
    <div className="star-orbit front" />
    <img className="pop-heart" src="/pop-heart.webp" alt="" />
    <img className="pop-glint" src="/pop-glint.webp" alt="" />
    <img className="pop-glint small" src="/pop-glint.webp" alt="" />
    <i /><i /><i />
  </div>;
}
