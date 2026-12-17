/**
 * Warm key, cool fill, and a rim so plastic pieces read as round toys
 * instead of flat color cards. No shadow maps: those are expensive on
 * mid-range tablets. Contact blobs are drawn by each scene.
 */
export function ToyLights({
  keyColor = '#fff4e0',
  fillColor = '#c4b5fd',
  rimColor = '#67e8f9',
}: {
  keyColor?: string
  fillColor?: string
  rimColor?: string
}) {
  return (
    <>
      <hemisphereLight
        color="#fff8ef"
        groundColor={fillColor}
        intensity={0.58}
      />
      <ambientLight intensity={0.16} />
      <directionalLight
        position={[4.6, 9.2, 3.4]}
        intensity={2.05}
        color={keyColor}
      />
      <directionalLight
        position={[-5.2, 4.2, -2.4]}
        intensity={0.72}
        color={fillColor}
      />
      <directionalLight
        position={[0.4, 3.2, -6]}
        intensity={0.48}
        color={rimColor}
      />
    </>
  )
}
