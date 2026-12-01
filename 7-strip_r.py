import glob, os, zipfile, shutil
shutil.rmtree('jars_clean',ignore_errors=True); os.makedirs('jars_clean')
n=0
for j in glob.glob('/tmp/aars/flat/*/classes.jar'):
    name=os.path.basename(os.path.dirname(j))+'.jar'
    dst=os.path.join('jars_clean',name)
    zin=zipfile.ZipFile(j)
    with zipfile.ZipFile(dst,'w',zipfile.ZIP_DEFLATED) as zout:
        for it in zin.infolist():
            base=it.filename.rsplit('/',1)[-1]
            if base=='R.class' or (base.startswith('R$') and base.endswith('.class')): continue
            zout.writestr(it,zin.read(it.filename))
    n+=1
for j in glob.glob('/tmp/aars/jars/*.jar'):
    name=os.path.basename(j)
    if name.endswith('.aar') or name.startswith('listenablefuture-'): continue
    shutil.copy(j,os.path.join('jars_clean',name)); n+=1
print("jars:",n)
