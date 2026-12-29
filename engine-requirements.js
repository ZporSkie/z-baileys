// @zporskie/z-baileys by ZporSkie
const major = parseInt(
    process.versions.node.split('.')[0],
    10
);
if (major < 20) {
    console.error(
        `\n[x] @zporskie/z-baileys butuh Node.js 20+.\n` +
        `    Node kamu sekarang: ${process.versions.node}.\n` +
        `    Upgrade dulu ke Node 20+ (disarankan Node 22 LTS).\n`
    );
    process.exit(1);
}
