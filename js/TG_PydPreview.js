import { app } from "../../scripts/app.js";

const NODE_NAME = 'TG_PydPreview'

app.registerExtension({
    name: "Pydocmaker Doc Preview",
    async beforeRegisterNodeDef(nodeType, nodeData, app) {
        // console.log(nodeData.name, NODE_NAME);
        if (nodeData.name !== NODE_NAME) {
            return
        }
        console.debug("TG_PydPreview", "FOUND!");

        nodeType.prototype.addOrUpdateIframe = function ({
            html,
            width,
            height,
            scale,
            isPortrait
        }) {

            console.debug("TG_PydPreview", "html", html);


            const normalizeWidth = (isPortrait ? width : height) * scale;
            const normalizeHeight = (isPortrait ? height : width) * scale;
            const widthPx = `${normalizeWidth}px`
            const heightPx = `${normalizeHeight}px`


            const node = this;
            function resize() {
                requestAnimationFrame(() => {
                    const sz = node.computeSize();
                    if (sz[1] < node.size[1]) {
                        node.size[1] = normalizeHeight + 20 + sz[1]
                    }
                    node.size[0] = normalizeWidth + 20

                    node.onResize?.(normalizeWidth, normalizeHeight);
                    app.graph.setDirtyCanvas(true, false);
                });
            }
            function refreshIframeSize(iframeEl) {
                iframeEl.style.minWidth = widthPx
                iframeEl.style.minHeight = heightPx
                iframeEl.style.maxWidth = widthPx
                iframeEl.style.maxHeight = heightPx
            }


            if (!this.iframeWidget) {
                const refreshEl = document.createElement("button");
                refreshEl.innerHTML = "refresh"
                refreshEl.style = `
                    height: 24px;
                    max-height: 24px;
                    border: #5a5a5a solid 2px;
                    background: #222222;
                    font-size: 12px;
                    color: #dddddd;
                `
                refreshEl.addEventListener('click', () => {
                    console.debug("TG_PydPreview", 'refresh')
                    iframeEl.srcdoc = ''
                    requestAnimationFrame(() => {
                        iframeEl.srcdoc = html
                    })
                })

                const iframeEl = document.createElement("iframe");
                iframeEl.style.border = 'none'


                const refreshWidget = this.addDOMWidget("Refresh", "div", refreshEl, {
                    minNodeSize: {
                        width: 100,
                        height: 32,
                    },
                    getMinHeight: () => 32,
                    getMaxHeight: () => 32,
                    getHeight: () => 32
                });

                const widget = this.addDOMWidget("html", "customtext", iframeEl, {
                    getValue() {
                        return iframeEl.value;
                    },
                    setValue(v) {
                        iframeEl.srcdoc = v;
                    },
                    getMinHeight: () => 32,
                    getMaxHeight: () => 32,
                    getHeight: () => 32
                });
                widget.iframeEl = iframeEl;
                widget.refreshEl = refreshEl;


                this.iframeWidget = widget;
                refreshIframeSize(iframeEl);
                resize();
            }
            this.iframeWidget.iframeEl.onload = () => {
            }
            refreshIframeSize(this.iframeWidget.iframeEl);
            resize();
            console.debug("TG_PydPreview", "new html", html);
            this.iframeWidget.iframeEl.srcdoc = html;
            
            console.debug("TG_PydPreview", "updated!")

        }


        const sanitizeMessageAttr = (msg, fallback) => Array.isArray(msg) && msg?.length === 1 ? msg[0] : fallback
        const sanitizeMessage = message => {
            console.debug("TG_PydPreview", "sanitizeMessage", "message", message);

            var h = message?.html; //sanitizeMessageAttr(message?.html, '');
            const width = sanitizeMessageAttr(message?.width, 0);
            const height = sanitizeMessageAttr(message?.height, 0);
            const scale = sanitizeMessageAttr(message?.scale, 1);
            const isPortrait = sanitizeMessageAttr(message?.is_portrait, true)
            const html = Array.isArray(h) ? h.join('') : h;
            console.debug("TG_PydPreview", "sanitizeMessage", html);
            return {
                html,
                width,
                height,
                scale,
                isPortrait
            }
        }

        const onExecuted = nodeType.prototype.onExecuted;
        nodeType.prototype.onExecuted = function (message) {
            console.debug("TG_PydPreview", "executing!", message);

            onExecuted?.apply(this, arguments);
            
            this.addOrUpdateIframe(sanitizeMessage(message));
        };

        const onConfigure = nodeType.prototype.onConfigure;
        nodeType.prototype.onConfigure = function () {
            onConfigure?.apply(this, arguments);
            if (!this.widgets_values) {
                return;
            }
            const [width, height, scale, isPortrait, html] = this.widgets_values
            if (!html) {
                return;
            }
            console.debug("TG_PydPreview", "updating!");
            this.addOrUpdateIframe(sanitizeMessage({ width, height, scale, isPortrait, html }));
        };

        // const onNodeCreated = nodeType.prototype.onNodeCreated;
        // nodeType.prototype.onNodeCreated = function () {
        //     onNodeCreated?.apply(this, arguments);
        //     // populate.call(this, [1].slice(+[1].length > 1));
        // };
    }
});
