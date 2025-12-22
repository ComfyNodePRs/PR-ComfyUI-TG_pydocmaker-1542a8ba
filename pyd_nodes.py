import pydocmaker as pyd
import json

_CATEGORY = "TG_pydocmaker"

class TG_PydGetMetadata:

    DESCRIPTION = "Get metadata from a Pydocmaker Doc."
    
    def __init__(self):
        pass
    
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                # A multiline text input
                "doc": ("*", {"forceInput": True}),
            },
        }

    RETURN_TYPES = ("*", "STRING")
    RETURN_NAMES = ("metadata_dict", "metadata_json")
    FUNCTION = "execute"
    CATEGORY = _CATEGORY

    def execute(self, doc):
        
        if isinstance(doc, list) and all([isinstance(e, (list, pyd.Doc)) for e in doc]):
            doc_pyd = []
            for d in doc:
                doc_pyd += d
        else:
            doc_pyd = doc

        if not isinstance(doc_pyd, pyd.Doc):
            doc_pyd = pyd.Doc(doc_pyd)

        return (doc_pyd.get_metadata(), )


class TG_PydPreview:

    DESCRIPTION = "Render a Pydocmaker Doc as HTML preview."

    @classmethod
    def INPUT_TYPES(s):
        return {
            "required": {
                "width": ("INT", {"default": 375, "min": 0}),
                "height": ("INT", {"default": 667, "min": 0}),
                "scale": ("FLOAT", {
                    "default": 1,
                    "min": 0.0,
                    "max": 10.0,
                    "step": 0.01,
                    "round": 0.001
                }),
                "is_portrait": ("BOOLEAN", {"default": True}),
                # "doc": ("*", {"forceInput": True}),
                "doc": ("*", {"forceInput": True}),
                
            },
            "optional": {
                "template": ("STRING", {"forceInput": True}),
                "template_params_json": ("*", {"forceInput": True}),
            },
            "hidden": {
                "unique_id": "UNIQUE_ID",
                "extra_pnginfo": "EXTRA_PNGINFO",
            }
        }

    INPUT_IS_LIST = True
    RETURN_TYPES = ("STRING",)
    FUNCTION = "runHtmlPreview"
    OUTPUT_NODE = True
    OUTPUT_IS_LIST = (True,)

    CATEGORY = _CATEGORY

    def runHtmlPreview(self, width, height, scale, is_portrait, doc, template=None, template_params=None, unique_id=None, extra_pnginfo=None):
        
        # print([isinstance(e, (list, pyd.Doc)) for e in doc], all([isinstance(e, (list, pyd.Doc)) for e in doc]))

        if isinstance(doc, list) and all([isinstance(e, (list, pyd.Doc)) for e in doc]):
            doc_pyd = []
            for d in doc:
                doc_pyd += d
        else:
            doc_pyd = doc

        if not isinstance(doc_pyd, pyd.Doc):
            doc_pyd = pyd.Doc(doc_pyd)

        
        if isinstance(template, list):
            template = '\n'.join(template)

        if template:
            print(template)

        if isinstance(template_params, str):
            template_params = json.loads(template_params)

        print(f'PydPreview Got Doc! {doc=}')
        html = doc_pyd.to_html(template=template, template_params=template_params)

        print(html)

        if unique_id is not None and extra_pnginfo is not None:
            if not isinstance(extra_pnginfo, list):
                print("Error: extra_pnginfo is not a list")
            elif (
                not isinstance(extra_pnginfo[0], dict)
                or "workflow" not in extra_pnginfo[0]
            ):
                print("Error: extra_pnginfo[0] is not a dict or missing 'workflow' key")
            else:
                workflow = extra_pnginfo[0]["workflow"]
                node = next(
                    (x for x in workflow["nodes"] if str(x["id"]) == str(unique_id[0])),
                    None,
                )
                if node:
                    node["widgets_values"] = [html]
        
        # print(f'PydPreview Got Doc! {html=}')

        return {"ui": {"html": html, "width": width, "height": height, "scale": scale, "is_portrait": is_portrait}, "result": (html,)}
