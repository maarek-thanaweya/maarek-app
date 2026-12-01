import glob, os, xml.etree.ElementTree as ET
import sys
def main(final_rt,outdir):
    types_final={}
    for line in open(final_rt,encoding='utf-8'):
        parts=line.strip().split(' ',3)
        if len(parts)<4: continue
        types_final[(parts[1],parts[2])]=(parts[0],parts[3])
    made=0
    for rt in glob.glob('/tmp/aars/flat/*/R.txt'):
        man=os.path.join(os.path.dirname(rt),'AndroidManifest.xml')
        pkg=ET.parse(man).getroot().get('package')
        if not pkg: continue
        types={}; miss=[]
        for line in open(rt,encoding='utf-8'):
            parts=line.strip().split(' ',3)
            if len(parts)<4: continue
            k=(parts[1],parts[2])
            v=types_final.get(k)
            if v is None: miss.append(k); continue
            types.setdefault(parts[1],[]).append((parts[2],v[0],v[1]))
        d=os.path.join(outdir,*pkg.split('.'))
        os.makedirs(d,exist_ok=True)
        out=['package %s;'%pkg,'public final class R {']
        for t,ents in types.items():
            out.append('  public static final class %s {'%t)
            for name,decl,v in ents:
                out.append('    public static final %s %s = %s;'%(decl,name,v))
            out.append('  }')
        out.append('}')
        open(os.path.join(d,'R.java'),'w').write('\n'.join(out))
        made+=1
        if miss: print("MISS in",pkg,len(miss),miss[:5])
    print("R.java generated for",made,"packages")
main(sys.argv[1],sys.argv[2])
