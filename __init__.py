__version__ = "1.0"

from .pyd_nodes import TG_PydPreview, TG_PydGetMetadata


WEB_DIRECTORY = "./js"

to_export = []

to_export += [TG_PydPreview, TG_PydGetMetadata]

to_export.sort(key=lambda cls: cls.__class__.__name__)

# This maps the class to a name in the UI
NODE_CLASS_MAPPINGS = {cls.__name__: cls for cls in to_export}

print(NODE_CLASS_MAPPINGS)

#     "TG_PydPreview": TG_PydPreview,
#     "TG_PydGetMetadata": TG_PydGetMetadata,

#     "TG_PyEval": TG_PyEval,
#     "TG_PyEditor": TG_PyEditor,
#     "TG_PyGetNamespace": TG_PyEvalNamespace,
#     "TG_PyCall": TG_PyCall,
    
# }


# This sets the display name in the menu
NODE_DISPLAY_NAME_MAPPINGS = { k:k for k in NODE_CLASS_MAPPINGS.keys()}



__all__ = ['NODE_CLASS_MAPPINGS', 'NODE_DISPLAY_NAME_MAPPINGS', 'WEB_DIRECTORY']