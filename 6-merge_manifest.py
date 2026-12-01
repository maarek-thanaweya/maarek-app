import xml.etree.ElementTree as ET, glob, re, sys
NS='http://schemas.android.com/apk/res/android'
A='{%s}'%NS
PKG='com.maarek.thanaweya'
base=open('AndroidManifest.xml',encoding='utf-8').read()
perms=set()
comps={}
for m in sorted(glob.glob('/tmp/aars/flat/*/AndroidManifest.xml')):
    root=ET.parse(m).getroot()
    for e in root:
        if e.tag=='uses-permission': perms.add(e.get(A+'name'))
    app=root.find('application')
    if app is None: continue
    for e in app:
        if e.tag not in ('activity','service','receiver','provider','meta-data'): continue
        xml=ET.tostring(e,encoding='unicode')
        xml=re.sub(r'\sxmlns:ns\d+="[^"]*"','',xml)
        xml=re.sub(r'\bns\d+:(ignore|targetApi|node)="[^"]*"','',xml)
        xml=re.sub(r'\bns\d+:','android:',xml)
        xml=xml.replace('${applicationId}',PKG)
        xml=re.sub(r'\s+',' ',xml).replace(' />','/>').strip()
        key=(e.tag,e.get(A+'name'))
        # keep entry with children if duplicate
        if key in comps and '<' in comps[key][10:]: continue
        comps[key]=xml
add=''
for p in sorted(perms): add+='  <uses-permission android:name="%s"/>\n'%p
add+='    <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="ca-app-pub-1536473711542595~6031373994"/>\n'
for xml in comps.values(): add+='    '+xml+'\n'
merged=base.replace('  <application','%s  <application'%add.replace('    <','XXXX',0),1)
# insert permissions before <application, components inside application
merged=base.replace('  <application',''.join('  <uses-permission android:name="%s"/>\n'%p for p in sorted(perms))+'  <application',1)
merged=merged.replace('    <activity android:name=".MainActivity"','    <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="ca-app-pub-1536473711542595~6031373994"/>\n'+''.join('    '+x+'\n' for x in comps.values())+'    <activity android:name=".MainActivity"',1)
open(sys.argv[1],'w',encoding='utf-8').write(merged)
print("merged manifest ->",sys.argv[1],"comps:",len(comps),"perms:",len(perms))
