/* Steady column moisture budget, cyclic longitude and impermeable polar edges.
   Incoming rates and loss rates (day^-1) already include spherical geometry.
   The four systems share neighbours. Symmetric sweep order damps directional bias. */
#ifdef _WIN32
#define API __declspec(dllexport)
#else
#define API
#endif
#include <math.h>
API int solve(int h, int w, const double *coef, const double *source, double *q,
              const double *cap,const double *loss,const double *pet) {
  for(int iter=0;iter<3000;iter++){
    double err=0;
    for(int j=0;j<h;j++){
      int y=iter&2?h-1-j:j;
      for(int i=0;i<w;i++){
        int x=iter&1?w-1-i:i, p=y*w+x;
        int a=(x?p-1:p+w-1)*4, b=(x==w-1?p-w+1:p+1)*4;
        int c=(y?p-w:p)*4,d=(y==h-1?p:p+w)*4;
        const double *f=coef+8*p,*s=source+4*p;
        double *v=q+4*p;
        double rate=0;
        for(int k=0;k<4;k++){
          double rhs=s[k]+f[0]*q[a+k]+f[1]*q[b+k]+f[2]*q[c+k]+f[3]*q[d+k];
          double z;
          if(k==0 || k==3) {
            double a=f[4],base=k==0?f[5]:f[6],pc=base*cap[p];
            double b=rhs>a*cap[p]+pc-fmin(pc*(1-loss[p]),pet[p])?0.68:0;
            z=(rhs+loss[p]*b*cap[p])/(a+loss[p]*(base+b));
            if((1-loss[p])*((base+b)*z-b*cap[p])>pet[p])
              z=(rhs+pet[p]+b*cap[p])/(a+base+b);
            rate=base+(b>0 && z>0?b*(1-cap[p]/z):0);
          } else z=rhs/(f[4]+rate);
          double diff=fabs(z-v[k]);
          if(diff>err)err=diff;
          v[k]=z;
        }
      }
    }
    if(err<0.000003)return iter+1;
  }
  return -1;
}
