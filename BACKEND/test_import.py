import sys
import traceback
try:
    from app.routers import medicine
    print("✓ Medicine imported successfully")
    print("Has router attr:", hasattr(medicine, 'router'))
    print("Module contents:", [x for x in dir(medicine) if not x.startswith('_')])
except Exception as e:
    print("ERROR importing medicine:")
    traceback.print_exc()
