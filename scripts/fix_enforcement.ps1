import re

# Fix profiles.js
with open('backend/src/routes/admin/profiles.js', 'r', encoding='utf-8') as f:
    content = f.read()

old_import_end = "} from '../../database/supabaseAdminServer.js';"
new_import_end = "} from '../../database/supabaseAdminServer.js';\nimport { enforceRequestSecurity } from '../../middlewares/requestSecurity.js';"
content = content.replace(old_import_end, new_import_end, 1)

old_call = "const requester = await requirePermissionRequest(req, PERMISSIONS.USERS_MANAGE);"
new_call = "const requester = await requirePermissionRequest(req, PERMISSIONS.USERS_MANAGE);\n    await enforceRequestSecurity({\n      req,\n      requester,\n      routeKey: 'api/admin/profiles',\n      action: 'write',\n      metadata: { entity: 'profiles' },\n    });"
content = content.replace(old_call, new_call, 1)

with open('backend/src/routes/admin/profiles.js', 'w', encoding='utf-8') as f:
    f.write(content)
print('profiles.js fixed')

# Fix enrollments.js
with open('backend/src/routes/admin/enrollments.js', 'r', encoding='utf-8') as f:
    content = f.read()

old_import_end2 = "} from '../../database/supabaseAdminServer.js';"
new_import_end2 = "} from '../../database/supabaseAdminServer.js';\nimport { enforceRequestSecurity } from '../../middlewares/requestSecurity.js';"
content = content.replace(old_import_end2, new_import_end2, 1)

old_call2 = "const requester = await requirePermissionRequest(req, PERMISSIONS.ENROLLMENTS_MANAGE);"
new_call2 = "const requester = await requirePermissionRequest(req, PERMISSIONS.ENROLLMENTS_MANAGE);\n    await enforceRequestSecurity({\n      req,\n      requester,\n      routeKey: 'api/admin/enrollments',\n      action: req.method === 'GET' ? 'read' : 'write',\n      metadata: { entity: 'enrollments' },\n    });"
content = content.replace(old_call2, new_call2, 1)

with open('backend/src/routes/admin/enrollments.js', 'w', encoding='utf-8') as f:
    f.write(content)
print('enrollments.js fixed')
